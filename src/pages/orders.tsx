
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
  Modal,
  Descriptions,
  Divider,
  Spin,
  Empty,
  message,
} from "antd";
import {
  SearchOutlined,
  ReloadOutlined,
  ShoppingCartOutlined,
  DollarOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  EyeOutlined,
} from "@ant-design/icons";
import { useEffect, useMemo, useState } from "react";
import AdminKpiCard from "../components/AdminKpiCard";

const { Title, Text } = Typography;

const API_URL = `${import.meta.env.VITE_API_BASE_URL}/api/admin/orders`;

interface OrderItem {
  productId: string;
  sellerId: string;
  productName: string;
  unitPriceInPaise: number;
  quantity: number;
}

interface Order {
  id: string;
  orderNumber: string;
  buyerId: string;
  buyerName: string;
  items: OrderItem[];
  totalAmountInPaise: number;
  paymentStatus: string;
  orderStatus: string;
  createdAt: string;
}

interface OrderDetail extends Order {
  items: OrderItem[];
}

export default function Orders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [paymentFilter, setPaymentFilter] = useState("All");
  const [selectedOrder, setSelectedOrder] = useState<OrderDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const token = () => localStorage.getItem("accessToken");

  const fetchOrders = async () => {
    setLoading(true);

    try {
      const response = await fetch(API_URL, {
        headers: {
          Authorization: `Bearer ${token()}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch orders");
      }

      const data = await response.json();
      setOrders(Array.isArray(data) ? data : []);
    } catch {
      message.error("Failed to load orders. Check API connection.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrderDetails = async (orderId: string) => {
    setModalOpen(true);
    setDetailLoading(true);
    setSelectedOrder(null);

    try {
      const response = await fetch(`${API_URL}/${orderId}`, {
        headers: {
          Authorization: `Bearer ${token()}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch order details");
      }

      const data = await response.json();
      setSelectedOrder(data);
    } catch {
      message.error("Unable to load order details.");
      setModalOpen(false);
    } finally {
      setDetailLoading(false);
    }
  };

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

  const orderStatusTag = (status: string) => {
    switch (status?.toLowerCase()) {
      case "pending":
        return <Tag color="warning">Pending</Tag>;
      case "processing":
        return <Tag color="processing">Processing</Tag>;
      case "shipped":
        return <Tag color="blue">Shipped</Tag>;
      case "delivered":
        return <Tag color="success">Delivered</Tag>;
      case "cancelled":
        return <Tag color="error">Cancelled</Tag>;
      case "completed":
        return <Tag color="success">Completed</Tag>;
      default:
        return <Tag>{status || "Unknown"}</Tag>;
    }
  };

  const paymentStatusTag = (status: string) => {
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

  const totalRevenue = orders
    .filter((order) => order.paymentStatus?.toLowerCase() === "paid")
    .reduce((sum, order) => sum + (order.totalAmountInPaise || 0), 0);

  const pendingOrders = orders.filter(
    (order) => order.orderStatus?.toLowerCase() === "pending"
  ).length;

  const completedOrders = orders.filter((order) => {
    const status = order.orderStatus?.toLowerCase();
    return status === "completed" || status === "delivered";
  }).length;

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const searchMatch =
        order.orderNumber?.toLowerCase().includes(search.toLowerCase()) ||
        order.buyerName?.toLowerCase().includes(search.toLowerCase());

      const statusMatch =
        statusFilter === "All" ||
        order.orderStatus?.toLowerCase() === statusFilter.toLowerCase();

      const paymentMatch =
        paymentFilter === "All" ||
        order.paymentStatus?.toLowerCase() === paymentFilter.toLowerCase();

      return searchMatch && statusMatch && paymentMatch;
    });
  }, [orders, search, statusFilter, paymentFilter]);

  const columns = [
    {
      title: "Order",
      key: "order",
      width: 170,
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
      title: "Buyer",
      dataIndex: "buyerName",
      key: "buyer",
      render: (name: string) => (
        <Text style={{ color: "#334155" }}>
          {name || "Unknown Buyer"}
        </Text>
      ),
    },
    {
      title: "Items",
      key: "items",
      render: (_: unknown, record: Order) => {
        const count = (record.items || []).reduce(
          (sum, item) => sum + item.quantity,
          0
        );

        return (
          <Text type="secondary">
            {count} {count === 1 ? "item" : "items"}
          </Text>
        );
      },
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
    {
      title: "Payment",
      dataIndex: "paymentStatus",
      key: "payment",
      render: (status: string) => paymentStatusTag(status),
    },
    {
      title: "Order Status",
      dataIndex: "orderStatus",
      key: "status",
      render: (status: string) => orderStatusTag(status),
    },
    {
      title: "Action",
      key: "action",
      width: 90,
      render: (_: unknown, record: Order) => (
        <Button
          icon={<EyeOutlined />}
          onClick={() => fetchOrderDetails(record.id)}
        />
      ),
    },
  ];

  const cardStyle = {
    borderRadius: 14,
    border: "none",
    boxShadow: "0 2px 10px rgba(15,23,42,0.04)",
  };

  const iconBox = (background: string, color: string) => ({
    width: 44,
    height: 44,
    borderRadius: 12,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background,
    color,
    fontSize: 20,
  });

  const kpiCard = (
    label: string,
    value: string | number,
    icon: React.ReactNode,
    background: string,
    color: string,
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
          <Text
            style={{
              fontSize: 12,
              color: "#64748b",
              fontWeight: 500,
            }}
          >
            {label}
          </Text>

          <Title
            level={3}
            style={{
              margin: "10px 0 4px",
              color: "#1e293b",
              fontSize: 24,
              fontWeight: 700,
            }}
          >
            {value}
          </Title>

          <Text style={{ color: "#94a3b8", fontSize: 12 }}>
            {footer}
          </Text>
        </div>

        <div style={iconBox(background, color)}>
          {icon}
        </div>
      </div>
    </AdminKpiCard>
  );

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#F5F7FA",
        padding: 24,
      }}
    >
      {/* Page Header */}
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
          <Title
            level={2}
            style={{
              margin: 0,
              color: "#1e293b",
              fontWeight: 700,
            }}
          >
            Orders
          </Title>

          <Text style={{ color: "#64748b", fontSize: 13 }}>
            Monitor and manage marketplace orders.
          </Text>
        </div>

        <Button
          icon={<ReloadOutlined />}
          onClick={fetchOrders}
          loading={loading}
          size="large"
          style={{
            borderRadius: 10,
            height: 42,
          }}
        >
          Refresh
        </Button>
      </div>

      {/* KPI Cards */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} xl={6}>
          {kpiCard(
            "Total Orders",
            orders.length.toLocaleString("en-IN"),
            <ShoppingCartOutlined />,
            "#EFF6FF",
            "#3B82F6",
            "All marketplace orders"
          )}
        </Col>

        <Col xs={24} sm={12} xl={6}>
          {kpiCard(
            "Paid Revenue",
            formatPrice(totalRevenue),
            <DollarOutlined />,
            "#ECFDF5",
            "#10B981",
            "From paid orders"
          )}
        </Col>

        <Col xs={24} sm={12} xl={6}>
          {kpiCard(
            "Pending Orders",
            pendingOrders,
            <ClockCircleOutlined />,
            "#FFF7ED",
            "#F59E0B",
            "Awaiting processing"
          )}
        </Col>

        <Col xs={24} sm={12} xl={6}>
          {kpiCard(
            "Completed",
            completedOrders,
            <CheckCircleOutlined />,
            "#F0FDF4",
            "#22C55E",
            "Delivered or completed"
          )}
        </Col>
      </Row>

      {/* Filters */}
      <Card
        style={{
          ...cardStyle,
          marginBottom: 20,
        }}
        bodyStyle={{ padding: 20 }}
      >
        <Row gutter={[12, 12]}>
          <Col xs={24} lg={10}>
            <Input
              size="large"
              prefix={<SearchOutlined style={{ color: "#94a3b8" }} />}
              placeholder="Search order number or buyer..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              allowClear
              style={{ borderRadius: 10 }}
            />
          </Col>

          <Col xs={24} sm={12} lg={7}>
            <Select
              size="large"
              value={statusFilter}
              onChange={setStatusFilter}
              style={{ width: "100%" }}
              options={[
                { label: "All Order Statuses", value: "All" },
                { label: "Pending", value: "Pending" },
                { label: "Processing", value: "Processing" },
                { label: "Shipped", value: "Shipped" },
                { label: "Delivered", value: "Delivered" },
                { label: "Completed", value: "Completed" },
                { label: "Cancelled", value: "Cancelled" },
              ]}
            />
          </Col>

          <Col xs={24} sm={12} lg={7}>
            <Select
              size="large"
              value={paymentFilter}
              onChange={setPaymentFilter}
              style={{ width: "100%" }}
              options={[
                { label: "All Payment Statuses", value: "All" },
                { label: "Paid", value: "Paid" },
                { label: "Pending", value: "Pending" },
                { label: "Failed", value: "Failed" },
                { label: "Refunded", value: "Refunded" },
              ]}
            />
          </Col>
        </Row>
      </Card>

      {/* Orders Table */}
      <Card
        style={cardStyle}
        bodyStyle={{ padding: 0 }}
      >
        <div style={{ padding: "20px 20px 0" }}>
          <Title
            level={5}
            style={{ margin: 0, color: "#1e293b" }}
          >
            All Orders
          </Title>

          <Text
            style={{
              fontSize: 12,
              color: "#64748b",
            }}
          >
            {filteredOrders.length} orders found
          </Text>
        </div>

        <Table
          columns={columns}
          dataSource={filteredOrders}
          rowKey="id"
          loading={loading}
          scroll={{ x: 1000 }}
          style={{ marginTop: 16 }}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `Total ${total} orders`,
          }}
          locale={{
            emptyText: <Empty description="No orders found" />,
          }}
        />
      </Card>

      {/* Order Details Modal */}
      <Modal
        title="Order Details"
        open={modalOpen}
        onCancel={() => {
          setModalOpen(false);
          setSelectedOrder(null);
        }}
        footer={[
          <Button
            key="close"
            onClick={() => setModalOpen(false)}
          >
            Close
          </Button>,
        ]}
        width={750}
      >
        {detailLoading ? (
          <div style={{ textAlign: "center", padding: 50 }}>
            <Spin size="large" />
          </div>
        ) : selectedOrder ? (
          <>
            <Descriptions
              bordered
              column={{ xs: 1, sm: 2 }}
              size="small"
            >
              <Descriptions.Item label="Order Number">
                {selectedOrder.orderNumber}
              </Descriptions.Item>

              <Descriptions.Item label="Buyer">
                {selectedOrder.buyerName || "Unknown Buyer"}
              </Descriptions.Item>

              <Descriptions.Item label="Order Status">
                {orderStatusTag(selectedOrder.orderStatus)}
              </Descriptions.Item>

              <Descriptions.Item label="Payment Status">
                {paymentStatusTag(selectedOrder.paymentStatus)}
              </Descriptions.Item>

              <Descriptions.Item label="Order Date">
                {formatDate(selectedOrder.createdAt)}
              </Descriptions.Item>

              <Descriptions.Item label="Order ID">
                {selectedOrder.id}
              </Descriptions.Item>
            </Descriptions>

            <Divider />

            <Title level={5}>Order Items</Title>

            <Table
              size="small"
              rowKey={(item) => item.productId}
              dataSource={selectedOrder.items || []}
              pagination={false}
              columns={[
                {
                  title: "Product",
                  dataIndex: "productName",
                  key: "product",
                },
                {
                  title: "Unit Price",
                  dataIndex: "unitPriceInPaise",
                  key: "price",
                  render: (price: number) => formatPrice(price),
                },
                {
                  title: "Quantity",
                  dataIndex: "quantity",
                  key: "quantity",
                },
                {
                  title: "Subtotal",
                  key: "subtotal",
                  render: (_: unknown, item: OrderItem) =>
                    formatPrice(item.unitPriceInPaise * item.quantity),
                },
              ]}
            />

            <div
              style={{
                textAlign: "right",
                marginTop: 20,
                padding: 16,
                background: "#F5F7FA",
                borderRadius: 12,
              }}
            >
              <Text type="secondary">Order Total</Text>

              <Title
                level={3}
                style={{
                  margin: "6px 0 0",
                  color: "#1e293b",
                }}
              >
                {formatPrice(selectedOrder.totalAmountInPaise)}
              </Title>
            </div>
          </>
        ) : null}
      </Modal>
    </div>
  );
}
