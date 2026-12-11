import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  App,
  Card,
  Col,
  Empty,
  Row,
  Segmented,
  Spin,
  Statistic,
  Typography,
} from "antd";
import {
  DollarOutlined,
  ShoppingCartOutlined,
  ShoppingOutlined,
  UserOutlined,
} from "@ant-design/icons";
import {
  CartesianGrid,
  Bar,
  BarChart,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as ChartTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { getAdminDashboard, getAdminOrders } from "../services/adminApi";
import AdminKpiCard from "../components/AdminKpiCard";

const { Title, Text } = Typography;

interface DashboardData {
  totalSellers: number;
  totalProducts: number;
  totalOrders: number;
  totalRevenueInPaise: number;
}

interface DashboardOrder {
  createdAt: string;
  totalAmountInPaise: number;
  paymentStatus: string;
  orderStatus: string;
}

interface TrendPoint {
  date: string;
  orders: number;
  revenue: number;
}

interface StatusPoint {
  name: string;
  value: number;
}

type RecordValue = Record<string, unknown>;

const PAYMENT_STATUS_COLORS: Record<string, string> = {
  paid: "#36a47a",
  pending: "#e5a13b",
  failed: "#e05252",
  refunded: "#8970d9",
  unknown: "#8791a0",
};

const isRecord = (value: unknown): value is RecordValue =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const getDashboardData = (response: unknown): DashboardData => {
  const record =
    isRecord(response) && isRecord(response.data) ? response.data : response;
  if (!isRecord(record)) {
    throw new Error("The dashboard API returned an invalid response.");
  }

  const fields = [
    "totalSellers",
    "totalProducts",
    "totalOrders",
    "totalRevenueInPaise",
  ] as const;
  const values = fields.map((field) => Number(record[field]));

  if (values.some((value) => !Number.isFinite(value))) {
    throw new Error("The dashboard API returned incomplete summary data.");
  }

  return {
    totalSellers: values[0],
    totalProducts: values[1],
    totalOrders: values[2],
    totalRevenueInPaise: values[3],
  };
};

const getOrders = (response: unknown): DashboardOrder[] => {
  let items: unknown = response;
  if (isRecord(response)) {
    items = response.data ?? response.orders;
  }
  if (!Array.isArray(items)) {
    throw new Error("The orders API returned an invalid response.");
  }

  return items.map((item: unknown) => {
    if (
      !isRecord(item) ||
      typeof item.createdAt !== "string" ||
      !Number.isFinite(Number(item.totalAmountInPaise))
    ) {
      throw new Error("The orders API returned an invalid order.");
    }

    return {
      createdAt: item.createdAt,
      totalAmountInPaise: Number(item.totalAmountInPaise),
      paymentStatus:
        typeof item.paymentStatus === "string" ? item.paymentStatus : "",
      orderStatus:
        typeof item.orderStatus === "string" ? item.orderStatus : "Unknown",
    };
  });
};

const getStatusBreakdown = (
  orders: DashboardOrder[],
  field: "orderStatus" | "paymentStatus"
): StatusPoint[] => {
  const statuses = new Map<string, StatusPoint>();

  orders.forEach((order) => {
    const name = order[field].trim() || "Unknown";
    const key = name.toLowerCase();
    const existing = statuses.get(key);
    statuses.set(key, {
      name: existing?.name ?? name,
      value: (existing?.value ?? 0) + 1,
    });
  });

  return Array.from(statuses.values()).sort((a, b) =>
    a.name.localeCompare(b.name)
  );
};

const dateKey = (date: Date) =>
  `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);

const getTrend = (orders: DashboardOrder[], dayCount: number): TrendPoint[] => {
  const days = Array.from({ length: dayCount }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (dayCount - index - 1));
    return date;
  });
  const dailyTotals = new Map(
    days.map((date) => [dateKey(date), { orders: 0, revenue: 0 }])
  );

  orders.forEach((order) => {
    const createdAt = new Date(order.createdAt);
    const totals = dailyTotals.get(dateKey(createdAt));
    if (!totals) return;

    totals.orders += 1;
    if (order.paymentStatus.toLowerCase() === "paid") {
      totals.revenue += order.totalAmountInPaise / 100;
    }
  });

  const dateFormatter = new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
  });

  return days.map((date) => ({
    date: dateFormatter.format(date),
    ...dailyTotals.get(dateKey(date))!,
  }));
};

export default function Dashboard() {
  const { message } = App.useApp();
  const [data, setData] = useState<DashboardData | null>(null);
  const [orders, setOrders] = useState<DashboardOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [trendLoading, setTrendLoading] = useState(true);
  const [error, setError] = useState("");
  const [trendError, setTrendError] = useState("");
  const [period, setPeriod] = useState<7 | 30>(7);

  useEffect(() => {
    let active = true;

    getAdminDashboard()
      .then((response) => {
        if (active) setData(getDashboardData(response));
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Dashboard request failed"
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    getAdminOrders()
      .then((response) => {
        if (active) setOrders(getOrders(response));
      })
      .catch((err: unknown) => {
        if (active) {
          setTrendError(
            err instanceof Error ? err.message : "Unable to load sales trend"
          );
          message.error("Unable to load dashboard sales trend");
        }
      })
      .finally(() => {
        if (active) setTrendLoading(false);
      });

    return () => {
      active = false;
    };
  }, [message]);

  const trend = useMemo(() => getTrend(orders, period), [orders, period]);
  const orderStatusBreakdown = useMemo(
    () => getStatusBreakdown(orders, "orderStatus"),
    [orders]
  );
  const paymentStatusBreakdown = useMemo(
    () => getStatusBreakdown(orders, "paymentStatus"),
    [orders]
  );
  const hasRecentOrders = trend.some((point) => point.orders > 0);

  if (loading) {
    return (
      <div style={{ display: "grid", minHeight: 280, placeItems: "center" }}>
        <Spin size="large" />
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: 24 }}>
        <Alert type="error" message={error} showIcon />
      </div>
    );
  }

  if (!data) {
    return (
      <div style={{ padding: 24 }}>
        <Alert type="warning" message="No dashboard data returned" showIcon />
      </div>
    );
  }

  return (
    <div style={{ padding: 24, minWidth: 0 }}>
      <div style={{ marginBottom: 22 }}>
        <Title level={3} style={{ margin: 0 }}>
          Admin Dashboard
        </Title>
        <Text type="secondary">
          Marketplace performance and recent sales activity
        </Text>
      </div>

      <Row gutter={[16, 16]} style={{ marginBottom: 24}}>
    
        <Col xs={24} sm={12} xl={6}>
          <AdminKpiCard bordered={false} style={{ borderRadius: 12 }}>
            <Statistic
              title="Total Sellers"
              value={data.totalSellers}
              prefix={<UserOutlined style={{ color: "#4778ed" }} />}
            />
            <Text type="secondary">Registered marketplace sellers</Text>
          </AdminKpiCard>
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <AdminKpiCard bordered={false} style={{ borderRadius: 12 }}>
            <Statistic
              title="Total Products"
              value={data.totalProducts}
              prefix={<ShoppingOutlined style={{ color: "#8970d9" }} />}
            />
            <Text type="secondary">Products listed in the catalog</Text>
          </AdminKpiCard>
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <AdminKpiCard bordered={false} style={{ borderRadius: 12 }}>
            <Statistic
              title="Total Orders"
              value={data.totalOrders}
              prefix={<ShoppingCartOutlined style={{ color: "#36a47a" }} />}
            />
            <Text type="secondary">Orders placed on the marketplace</Text>
          </AdminKpiCard>
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <AdminKpiCard bordered={false} style={{ borderRadius: 12 }}>
            <Statistic
              title="Revenue"
              value={data.totalRevenueInPaise / 100}
              precision={0}
              prefix={<DollarOutlined style={{ color: "#db9a40" }} />}
              formatter={(value) =>
                `₹${Number(value).toLocaleString("en-IN")}`
              }
            />
            <Text type="secondary">Total paid order value</Text>
          </AdminKpiCard>
        </Col>
      </Row>

      <Card
        bordered={false}
        style={{ marginTop: 16, borderRadius: 12 }}
        styles={{ body: { padding: 20 } }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            flexWrap: "wrap",
            gap: 12,
            marginBottom: 18,
          }}
        >
          <div>
            <Title level={5} style={{ margin: 0 }}>
              Sales overview
            </Title>
            <Text type="secondary">
              Daily order volume and paid revenue
            </Text>
          </div>
          <Segmented
            options={[
              { label: "7 days", value: 7 },
              { label: "30 days", value: 30 },
            ]}
            value={period}
            onChange={(value) => setPeriod(value === 30 ? 30 : 7)}
          />
        </div>

        {trendError ? (
          <Alert
            type="warning"
            message={`Sales trend unavailable: ${trendError}`}
            showIcon
          />
        ) : trendLoading ? (
          <div style={{ display: "grid", height: 320, placeItems: "center" }}>
            <Spin />
          </div>
        ) : (
          <div style={{ position: "relative", height: 320, minWidth: 0 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={trend}
                margin={{ top: 8, right: 12, bottom: 4, left: 0 }}
              >
                <CartesianGrid stroke="#edf0f4" strokeDasharray="3 3" />
                <XAxis
                  dataKey="date"
                  tick={{ fill: "#8791a0", fontSize: 11 }}
                  tickLine={false}
                  axisLine={{ stroke: "#e5e9ef" }}
                  minTickGap={18}
                />
                <YAxis
                  yAxisId="orders"
                  allowDecimals={false}
                  tick={{ fill: "#8791a0", fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  width={38}
                />
                <YAxis
                  yAxisId="revenue"
                  orientation="right"
                  tickFormatter={(value: number) => `₹${value}`}
                  tick={{ fill: "#8791a0", fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  width={52}
                />
                <ChartTooltip
                  formatter={(value, name) =>
                    name === "Revenue"
                      ? [formatCurrency(Number(value)), name]
                      : [Number(value).toLocaleString("en-IN"), name]
                  }
                  contentStyle={{
                    border: "1px solid #e8ebf0",
                    borderRadius: 8,
                    boxShadow: "0 6px 18px #17203312",
                  }}
                />
                <Legend
                  verticalAlign="top"
                  align="right"
                  wrapperStyle={{ paddingBottom: 12, fontSize: 12 }}
                />
                <Line
                  yAxisId="orders"
                  type="monotone"
                  dataKey="orders"
                  name="Orders"
                  stroke="#4778ed"
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: "#4778ed", strokeWidth: 0 }}
                  activeDot={{ r: 5 }}
                />
                <Line
                  yAxisId="revenue"
                  type="monotone"
                  dataKey="revenue"
                  name="Revenue"
                  stroke="#36a47a"
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: "#36a47a", strokeWidth: 0 }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
            {!hasRecentOrders && (
              <div
                style={{
                  position: "absolute",
                  inset: "45% 0 auto",
                  textAlign: "center",
                  pointerEvents: "none",
                }}
              >
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description="No orders in this period"
                />
              </div>
            )}
          </div>
        )}
      </Card>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={12}>
          <Card
            bordered={false}
            style={{ height: "100%", borderRadius: 12 }}
            styles={{ body: { padding: 20 } }}
          >
            <Title level={5} style={{ margin: "0 0 4px" }}>
              Orders by status
            </Title>
            <Text type="secondary">Current order fulfillment breakdown</Text>
            {trendError ? (
              <Alert
                style={{ marginTop: 20 }}
                type="warning"
                message={`Order status data unavailable: ${trendError}`}
                showIcon
              />
            ) : trendLoading ? (
              <div style={{ display: "grid", height: 280, placeItems: "center" }}>
                <Spin />
              </div>
            ) : orderStatusBreakdown.length === 0 ? (
              <div style={{ display: "grid", height: 280, placeItems: "center" }}>
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description="No orders available"
                />
              </div>
            ) : (
              <div style={{ height: 280, marginTop: 12, minWidth: 0 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={orderStatusBreakdown}
                    layout="vertical"
                    margin={{ top: 4, right: 16, bottom: 4, left: 0 }}
                  >
                    <CartesianGrid
                      horizontal={false}
                      stroke="#edf0f4"
                      strokeDasharray="3 3"
                    />
                    <XAxis
                      type="number"
                      allowDecimals={false}
                      tick={{ fill: "#8791a0", fontSize: 11 }}
                      tickLine={false}
                      axisLine={{ stroke: "#e5e9ef" }}
                    />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={96}
                      tick={{ fill: "#8791a0", fontSize: 11 }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <ChartTooltip
                      formatter={(value) => [
                        Number(value).toLocaleString("en-IN"),
                        "Orders",
                      ]}
                      contentStyle={{
                        border: "1px solid #e8ebf0",
                        borderRadius: 8,
                      }}
                    />
                    <Bar
                      dataKey="value"
                      name="Orders"
                      fill="#4778ed"
                      radius={[0, 6, 6, 0]}
                      maxBarSize={28}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card
            bordered={false}
            style={{ height: "100%", borderRadius: 12 }}
            styles={{ body: { padding: 20 } }}
          >
            <Title level={5} style={{ margin: "0 0 4px" }}>
              Payments by status
            </Title>
            <Text type="secondary">
              Paid, pending, failed, and refunded orders
            </Text>
            {trendError ? (
              <Alert
                style={{ marginTop: 20 }}
                type="warning"
                message={`Payment status data unavailable: ${trendError}`}
                showIcon
              />
            ) : trendLoading ? (
              <div style={{ display: "grid", height: 280, placeItems: "center" }}>
                <Spin />
              </div>
            ) : paymentStatusBreakdown.length === 0 ? (
              <div style={{ display: "grid", height: 280, placeItems: "center" }}>
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description="No payment data available"
                />
              </div>
            ) : (
              <div style={{ height: 280, marginTop: 12, minWidth: 0 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={paymentStatusBreakdown}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={56}
                      outerRadius={88}
                      paddingAngle={3}
                    >
                      {paymentStatusBreakdown.map((entry) => (
                        <Cell
                          key={entry.name}
                          fill={
                            PAYMENT_STATUS_COLORS[entry.name.toLowerCase()] ??
                            PAYMENT_STATUS_COLORS.unknown
                          }
                        />
                      ))}
                    </Pie>
                    <ChartTooltip
                      formatter={(value, name) => [
                        Number(value).toLocaleString("en-IN"),
                        name,
                      ]}
                      contentStyle={{
                        border: "1px solid #e8ebf0",
                        borderRadius: 8,
                      }}
                    />
                    <Legend
                      verticalAlign="bottom"
                      wrapperStyle={{ fontSize: 12 }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </Card>
        </Col>
      </Row>
    </div>
  );
}
