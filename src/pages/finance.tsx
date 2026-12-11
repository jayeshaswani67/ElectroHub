
import {
  Card,
  Row,
  Col,
  Typography,
  Table,
  Input,
  Select,
  Tag,
  Space,
  Button,
  Empty,
  message,
} from "antd";
import {
  SearchOutlined,
  ReloadOutlined,
  DollarOutlined,
  WalletOutlined,
  ClockCircleOutlined,
  BarChartOutlined,
} from "@ant-design/icons";
import type { ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import AdminKpiCard from "../components/AdminKpiCard";

const { Title, Text } = Typography;

const API_URL = `${import.meta.env.VITE_API_BASE_URL}/api/admin/orders`;

interface Order {
  id: string;
  orderNumber: string;
  buyerId: string;
  buyerName: string;
  items: {
    productId: string;
    productName: string;
    unitPriceInPaise: number;
    quantity: number;
  }[];
  totalAmountInPaise: number;
  paymentStatus: string;
  orderStatus: string;
  createdAt: string;
}

const DEMO_ORDERS: Order[] = [
  {
    id: "demo-finance-001",
    orderNumber: "ORD-2026-1048",
    buyerId: "buyer-demo-001",
    buyerName: "Aarav Sharma",
    items: [
      {
        productId: "product-demo-001",
        productName: "Wireless Noise-Cancelling Headphones",
        unitPriceInPaise: 899900,
        quantity: 1,
      },
    ],
    totalAmountInPaise: 899900,
    paymentStatus: "paid",
    orderStatus: "delivered",
    createdAt: "2026-11-25T10:42:00.000Z",
  },
  {
    id: "demo-finance-002",
    orderNumber: "ORD-2026-1047",
    buyerId: "buyer-demo-002",
    buyerName: "Mira Patel",
    items: [
      {
        productId: "product-demo-002",
        productName: "Smart Watch Series 5",
        unitPriceInPaise: 1299900,
        quantity: 1,
      },
    ],
    totalAmountInPaise: 1299900,
    paymentStatus: "paid",
    orderStatus: "shipped",
    createdAt: "2026-11-24T15:18:00.000Z",
  },
  {
    id: "demo-finance-003",
    orderNumber: "ORD-2026-1046",
    buyerId: "buyer-demo-003",
    buyerName: "Kabir Mehta",
    items: [
      {
        productId: "product-demo-003",
        productName: "Portable Bluetooth Speaker",
        unitPriceInPaise: 349900,
        quantity: 2,
      },
    ],
    totalAmountInPaise: 699800,
    paymentStatus: "pending",
    orderStatus: "pending",
    createdAt: "2026-11-24T09:05:00.000Z",
  },
  {
    id: "demo-finance-004",
    orderNumber: "ORD-2026-1045",
    buyerId: "buyer-demo-004",
    buyerName: "Isha Nair",
    items: [
      {
        productId: "product-demo-004",
        productName: "65W USB-C Fast Charger",
        unitPriceInPaise: 199900,
        quantity: 2,
      },
    ],
    totalAmountInPaise: 399800,
    paymentStatus: "paid",
    orderStatus: "processing",
    createdAt: "2026-11-23T12:30:00.000Z",
  },
  {
    id: "demo-finance-005",
    orderNumber: "ORD-2026-1044",
    buyerId: "buyer-demo-005",
    buyerName: "Rohan Desai",
    items: [
      {
        productId: "product-demo-005",
        productName: "Mechanical Gaming Keyboard",
        unitPriceInPaise: 579900,
        quantity: 1,
      },
    ],
    totalAmountInPaise: 579900,
    paymentStatus: "failed",
    orderStatus: "cancelled",
    createdAt: "2026-11-22T18:12:00.000Z",
  },
  {
    id: "demo-finance-006",
    orderNumber: "ORD-2026-1043",
    buyerId: "buyer-demo-006",
    buyerName: "Ananya Rao",
    items: [
      {
        productId: "product-demo-006",
        productName: "4K Ultra HD Webcam",
        unitPriceInPaise: 649900,
        quantity: 1,
      },
    ],
    totalAmountInPaise: 649900,
    paymentStatus: "refunded",
    orderStatus: "refunded",
    createdAt: "2026-11-21T11:24:00.000Z",
  },
];

export default function Finance() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [isDemoData, setIsDemoData] = useState(false);
  const [search, setSearch] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("All");

  const fetchOrders = async () => {
    setLoading(true);

    try {
      const token = localStorage.getItem("accessToken");

      const response = await fetch(API_URL, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch financial data");
      }

      const data = await response.json();
      if (Array.isArray(data) && data.length > 0) {
        setOrders(data);
        setIsDemoData(false);
      } else {
        setOrders(DEMO_ORDERS);
        setIsDemoData(true);
      }
    } catch {
      setOrders(DEMO_ORDERS);
      setIsDemoData(true);
      message.error("Unable to load finance data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const formatPrice = (amountInPaise: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format((amountInPaise || 0) / 100);
  };

  const formatDate = (date: string) => {
    if (!date) return "—";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const paidOrders = orders.filter(
    (order) => order.paymentStatus?.toLowerCase() === "paid"
  );

  const pendingPaymentOrders = orders.filter(
    (order) => order.paymentStatus?.toLowerCase() === "pending"
  );

  const paidRevenue = paidOrders.reduce(
    (sum, order) => sum + (order.totalAmountInPaise || 0),
    0
  );

  const pendingAmount = pendingPaymentOrders.reduce(
    (sum, order) => sum + (order.totalAmountInPaise || 0),
    0
  );

  const averageOrderValue =
    paidOrders.length > 0
      ? Math.round(paidRevenue / paidOrders.length)
      : 0;

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const searchMatch =
        order.orderNumber?.toLowerCase().includes(search.toLowerCase()) ||
        order.buyerName?.toLowerCase().includes(search.toLowerCase());

      const paymentMatch =
        paymentFilter === "All" ||
        order.paymentStatus?.toLowerCase() === paymentFilter.toLowerCase();

      return searchMatch && paymentMatch;
    });
  }, [orders, search, paymentFilter]);

  const paymentTag = (status: string) => {
    switch (status?.toLowerCase()) {
      case "paid":
        return <Tag color="success">Paid</Tag>;
      case "pending":
        return <Tag color="warning">Pending</Tag>;
      case "failed":
        return <Tag color="error">Failed</Tag>;
      case "refunded":
        return <Tag color="purple">Refunded</Tag>;
      default:
        return <Tag>{status || "Unknown"}</Tag>;
    }
  };

  const cardStyle = {
    borderRadius: 14,
    border: "none",
    boxShadow: "0 2px 10px rgba(15,23,42,0.04)",
  };

  const kpiCard = (
    label: string,
    value: string | number,
    icon: ReactNode,
    background: string,
    iconColor: string,
    footer: string
  ) => (
    <AdminKpiCard
      style={cardStyle}
      bodyStyle={{ padding: 20 }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
        }}
      >
        <div>
          <Text style={{ fontSize: 12, color: "#64748b" }}>
            {label}
          </Text>

          <Title
            level={3}
            style={{
              margin: "10px 0 4px",
              fontSize: 24,
              color: "#1e293b",
              fontWeight: 700,
            }}
          >
            {value}
          </Title>

          <Text style={{ fontSize: 12, color: "#94a3b8" }}>
            {footer}
          </Text>
        </div>

        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: 12,
            background,
            color: iconColor,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 20,
          }}
        >
          {icon}
        </div>
      </div>
    </AdminKpiCard>
  );

  const columns = [
    {
      title: "Transaction",
      key: "transaction",
      render: (_: unknown, record: Order) => (
        <Space direction="vertical" size={2}>
          <Text strong style={{ color: "#1e293b" }}>
            {record.orderNumber}
          </Text>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {formatDate(record.createdAt)}
          </Text>
        </Space>
      ),
    },
    {
      title: "Customer",
      dataIndex: "buyerName",
      key: "buyer",
      render: (name: string) => (
        <Text style={{ color: "#334155" }}>
          {name || "Unknown Buyer"}
        </Text>
      ),
    },
    {
      title: "Order Status",
      dataIndex: "orderStatus",
      key: "orderStatus",
      render: (status: string) => (
        <Tag>{status || "Unknown"}</Tag>
      ),
    },
    {
      title: "Payment Status",
      dataIndex: "paymentStatus",
      key: "paymentStatus",
      render: (status: string) => paymentTag(status),
    },
    {
      title: "Amount",
      dataIndex: "totalAmountInPaise",
      key: "amount",
      render: (amount: number) => (
        <Text strong style={{ color: "#1e293b" }}>
          {formatPrice(amount)}
        </Text>
      ),
    },
  ];

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#F5F7FA",
        padding: 24,
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 16,
          marginBottom: 24,
        }}
      >
        <div>
          <Space align="center" size={10}>
            <Title
              level={2}
              style={{
                margin: 0,
                color: "#1e293b",
                fontWeight: 700,
              }}
            >
              Finance
            </Title>
          </Space>

         
        </div>

        <Button
          size="large"
          icon={<ReloadOutlined />}
          loading={loading}
          onClick={fetchOrders}
          style={{ borderRadius: 10, height: 42 }}
        >
          Refresh
        </Button>
      </div>

      {/* KPI Cards */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} xl={6}>
          {kpiCard(
            "Gross Revenue",
            formatPrice(paidRevenue),
            <DollarOutlined />,
            "#ECFDF5",
            "#10B981",
            "From paid orders"
          )}
        </Col>

        <Col xs={24} sm={12} xl={6}>
          {kpiCard(
            "Pending Payments",
            formatPrice(pendingAmount),
            <ClockCircleOutlined />,
            "#FFF7ED",
            "#F59E0B",
            `${pendingPaymentOrders.length} unpaid orders`
          )}
        </Col>

        <Col xs={24} sm={12} xl={6}>
          {kpiCard(
            "Paid Transactions",
            paidOrders.length,
            <WalletOutlined />,
            "#EFF6FF",
            "#3B82F6",
            "Successful payments"
          )}
        </Col>

        <Col xs={24} sm={12} xl={6}>
          {kpiCard(
            "Average Order Value",
            formatPrice(averageOrderValue),
            <BarChartOutlined />,
            "#F5F3FF",
            "#8B5CF6",
            "Average per paid order"
          )}
        </Col>
      </Row>

      {/* Payment Table */}
      <Card style={cardStyle} bodyStyle={{ padding: 20 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 16,
            marginBottom: 20,
          }}
        >
          <div>
            <Title
              level={5}
              style={{ margin: 0, color: "#1e293b" }}
            >
              Transactions
            </Title>

            <Text style={{ fontSize: 12, color: "#64748b" }}>
              Order-based payment records
            </Text>
          </div>
        </div>

        {/* Filters */}
        <Row gutter={[12, 12]} style={{ marginBottom: 20 }}>
          <Col xs={24} md={14}>
            <Input
              size="large"
              prefix={<SearchOutlined style={{ color: "#94a3b8" }} />}
              placeholder="Search order number or customer..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              allowClear
              style={{ borderRadius: 10 }}
            />
          </Col>

          <Col xs={24} md={10}>
            <Select
              size="large"
              value={paymentFilter}
              onChange={setPaymentFilter}
              style={{ width: "100%" }}
              options={[
                { label: "All Payments", value: "All" },
                { label: "Paid", value: "Paid" },
                { label: "Pending", value: "Pending" },
                { label: "Failed", value: "Failed" },
                { label: "Refunded", value: "Refunded" },
              ]}
            />
          </Col>
        </Row>

        <Table
          columns={columns}
          dataSource={filteredOrders}
          rowKey="id"
          loading={loading}
          scroll={{ x: 900 }}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `Total ${total} transactions`,
          }}
          locale={{
            emptyText: <Empty description="No transactions found" />,
          }}
        />
      </Card>
    </div>
  );
}
