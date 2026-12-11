
import {
  Table,
  Card,
  Row,
  Col,
  Avatar,
  Input,
  Select,
  Tag,
  Typography,
  Space,
  Button,
  Tooltip,
  message,
  Alert,
} from "antd";
import {
  SearchOutlined,
  ReloadOutlined,
  EyeOutlined,
  AppstoreOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  InboxOutlined,
} from "@ant-design/icons";
import { useEffect, useMemo, useState } from "react";
import { getAdminProducts } from "../services/adminApi";
import AdminKpiCard from "../components/AdminKpiCard";


const { Title, Text } = Typography;

interface Product {
  id: string;
  name: string;
  slug?: string;
  sku?: string;
  sellerId?: string;
  sellerName?: string;
  categoryId?: string;
  categoryName?: string;
  priceInPaise?: number;
  stock?: number;
  images?: string[];
  status: string;
  createdAt?: string;
}

type ProductRecord = Record<string, unknown>;

const isRecord = (value: unknown): value is ProductRecord =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const firstText = (...values: unknown[]): string | undefined => {
  const value = values.find(
    (candidate) =>
      (typeof candidate === "string" && candidate.trim()) ||
      typeof candidate === "number"
  );
  return value === undefined ? undefined : String(value);
};

const relatedName = (value: unknown) =>
  isRecord(value)
    ? firstText(value.name, value.displayName, value.title)
    : firstText(value);

const numberValue = (...values: unknown[]): number | undefined => {
  const value = values.find(
    (candidate) =>
      (typeof candidate === "number" ||
        (typeof candidate === "string" && candidate.trim() !== "")) &&
      Number.isFinite(Number(candidate))
  );
  return value === undefined ? undefined : Number(value);
};

const parseProducts = (response: unknown): Product[] => {
  let items: unknown = response;
  if (isRecord(items)) {
    items = items.data ?? items.products ?? items.items;
  }
  if (isRecord(items)) {
    items = items.products ?? items.items;
  }
  if (!Array.isArray(items)) {
    throw new Error("The products API returned an invalid response.");
  }

  return items.map((item: unknown) => {
    if (!isRecord(item)) {
      throw new Error("The products API returned an invalid product.");
    }

    const id = firstText(item.id, item.productId);
    const name = firstText(item.name, item.productName, item.title);
    if (!id || !name) {
      throw new Error("The products API returned a product without an id or name.");
    }

    return {
      id,
      name,
      slug: firstText(item.slug),
      sku: firstText(item.sku, item.SKU, item.stockKeepingUnit),
      sellerId: firstText(item.sellerId),
      sellerName: relatedName(item.sellerName ?? item.seller),
      categoryId: firstText(item.categoryId),
      categoryName: relatedName(item.categoryName ?? item.category),
      priceInPaise: numberValue(
        item.priceInPaise,
        item.unitPriceInPaise
      ),
      stock: numberValue(item.stock, item.stockQuantity, item.quantityAvailable),
      images: Array.isArray(item.images)
        ? item.images.filter(
            (image): image is string => typeof image === "string"
          )
        : undefined,
      status: firstText(item.status) ?? "Unknown",
      createdAt: firstText(item.createdAt),
    };
  });
};

const loadProducts = async () => parseProducts(await getAdminProducts());

const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "Unable to load products.";

export default function Products() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");

  useEffect(() => {
    let active = true;

    loadProducts()
      .then((items) => {
        if (active) {
          setProducts(items);
          setLoadError("");
        }
      })
      .catch((error: unknown) => {
        if (active) setLoadError(getErrorMessage(error));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const refreshProducts = async () => {
    setLoading(true);
    try {
      setProducts(await loadProducts());
      setLoadError("");
    } catch (error) {
      const errorMessage = getErrorMessage(error);
      setLoadError(errorMessage);
      message.error(`Unable to load products: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  const categories = useMemo(() => {
    return Array.from(
      new Set(
        products
          .map((product) => product.categoryName)
          .filter(Boolean)
      )
    );
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const searchMatch =
        product.name?.toLowerCase().includes(search.toLowerCase()) ||
        product.sku?.toLowerCase().includes(search.toLowerCase()) ||
        product.sellerName?.toLowerCase().includes(search.toLowerCase());

      const statusMatch =
        statusFilter === "All" ||
        product.status?.toLowerCase() === statusFilter.toLowerCase();

      const categoryMatch =
        categoryFilter === "All" ||
        product.categoryName === categoryFilter;

      return searchMatch && statusMatch && categoryMatch;
    });
  }, [products, search, statusFilter, categoryFilter]);

  const totalProducts = products.length;

  const activeProducts = products.filter(
    (p) => p.status?.toLowerCase() === "active"
  ).length;

  const pendingProducts = products.filter(
    (p) => p.status?.toLowerCase() === "pending"
  ).length;

  const archivedProducts = products.filter(
    (p) => p.status?.toLowerCase() === "archived"
  ).length;

  const productStats = [
    {
      label: "Total products",
      value: totalProducts,
      detail: "Across all categories",
      icon: <AppstoreOutlined />,
      color: "#2563eb",
      background: "#eff6ff",
    },
    {
      label: "Active listings",
      value: activeProducts,
      detail: "Available to buyers",
      icon: <CheckCircleOutlined />,
      color: "#10b981",
      background: "#ecfdf5",
    },
    {
      label: "Pending review",
      value: pendingProducts,
      detail: "Waiting for approval",
      icon: <ClockCircleOutlined />,
      color: "#d97706",
      background: "#fffbeb",
    },
    {
      label: "Archived",
      value: archivedProducts,
      detail: "Inactive listings",
      icon: <InboxOutlined />,
      color: "#7c3aed",
      background: "#f5f3ff",
    },
  ];

  const formatPrice = (priceInPaise: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format((priceInPaise || 0) / 100);
  };

  const statusTag = (status: string) => {
    switch (status?.toLowerCase()) {
      case "active":
        return <Tag color="success">Active</Tag>;

      case "pending":
        return <Tag color="warning">Pending</Tag>;

      case "archived":
        return <Tag color="default">Archived</Tag>;

      case "rejected":
        return <Tag color="error">Rejected</Tag>;

      default:
        return <Tag>{status || "Unknown"}</Tag>;
    }
  };

  const columns = [
    {
      title: "Product",
      key: "product",
      width: 280,
      render: (_: unknown, record: Product) => (
        <Space size={10}>
          <Avatar
            shape="square"
            size={42}
            style={{
              borderRadius: 10,
              background: "#eff6ff",
              color: "#2563eb",
            }}
            icon={<AppstoreOutlined />}
          />

          <Space direction="vertical" size={2}>
            <Text strong style={{ fontSize: 13 }}>{record.name}</Text>
            <Text type="secondary" style={{ fontSize: 12 }}>
              SKU: {record.sku || "—"}
            </Text>
          </Space>
        </Space>
      ),
    },
    {
      title: "Seller",
      dataIndex: "sellerName",
      key: "seller",
      render: (name: string) => name || "Unknown Seller",
    },
    {
      title: "Category",
      dataIndex: "categoryName",
      key: "category",
      render: (name: string) => name || "Uncategorized",
    },
    {
      title: "Price",
      dataIndex: "priceInPaise",
      key: "price",
      render: (price?: number) => (
        <Text strong>{price === undefined ? "—" : formatPrice(price)}</Text>
      ),
    },
    {
      title: "Stock",
      dataIndex: "stock",
      key: "stock",
      render: (stock: number) => {
        if (stock === undefined) return <Text type="secondary">—</Text>;
        const quantity = stock;

        return (
          <Tag color={quantity === 0 ? "error" : quantity <= 5 ? "warning" : "success"}>
            {quantity} units
          </Tag>
        );
      },
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status: string) => statusTag(status),
    },
    {
      title: "Action",
      key: "action",
      render: (_: unknown, record: Product) => (
        <Tooltip title="View product information">
          <Button
            icon={<EyeOutlined />}
            onClick={() =>
              message.info(`Product ID: ${record.id}`)
            }
          />
        </Tooltip>
      ),
    },
  ];

  return (
    <div className="products-page">
      <style>{`
        .products-page {
          box-sizing: border-box;
          min-height: 100%;
          padding: 28px;
          background: #f5f7fa;
        }

        .products-page .ant-card {
          border-radius: 16px;
          box-shadow: 0 3px 14px rgba(15, 23, 42, 0.045);
        }

        .products-page .products-heading {
          margin-bottom: 22px;
        }

        .products-page .products-heading h3 {
          color: #1e293b;
          font-size: 24px;
          font-weight: 700;
        }

        .products-page .products-stat-card {
          background: #fff;
        }

        .products-page .products-table-card .ant-card-head {
          min-height: 58px;
          border-bottom-color: #f1f4f8;
        }

        .products-page .ant-table-thead > tr > th {
          color: #64748b;
          background: #f8fafc;
          font-size: 12px;
          font-weight: 600;
        }

        .products-page .ant-table-tbody > tr > td {
          padding-top: 13px;
          padding-bottom: 13px;
          color: #475569;
          font-size: 13px;
        }

        .products-page .ant-table-tbody > tr:hover > td {
          background: #f8fafc !important;
        }

        @media (max-width: 640px) {
          .products-page {
            padding: 16px;
          }

          .products-page .products-heading h3 {
            font-size: 21px;
          }
        }

        @media (max-width: 420px) {
          .products-page {
            padding: 12px;
          }
        }
      `}</style>

      <div
        className="products-heading"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 16,
        }}
      >
        <div>
          <Title level={3} style={{ margin: 0 }}>
            Products
          </Title>
          <Text type="secondary" style={{ color: "#64748b", fontSize: 13 }}>
            Manage your marketplace inventory and listings.
          </Text>
        </div>
        <Button
          icon={<ReloadOutlined />}
          onClick={() => void refreshProducts()}
          loading={loading}
          style={{ height: 38, borderRadius: 8, color: "#475569" }}
        >
          Refresh
        </Button>
      </div>

      {loadError && (
        <Alert
          type="error"
          showIcon
          message="Unable to load products"
          description={loadError}
          action={
            <Button size="small" onClick={() => void refreshProducts()}>
              Retry
            </Button>
          }
          style={{ marginBottom: 16 }}
        />
      )}

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        {productStats.map((stat) => (
          <Col xs={24} sm={12} xl={6} key={stat.label}>
            <AdminKpiCard
              className="products-stat-card"
              bordered={false}
              style={{
                borderRadius: 14,
                border: "none",
                boxShadow: "0 2px 10px rgba(15,23,42,0.04)",
              }}
              styles={{ body: { padding: 20 } }}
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
                    {stat.label}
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
                    {stat.value.toLocaleString("en-IN")}
                  </Title>
                  <Text style={{ color: "#94a3b8", fontSize: 12 }}>
                    {stat.detail}
                  </Text>
                </div>
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 12,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: stat.background,
                    color: stat.color,
                    fontSize: 20,
                  }}
                >
                  {stat.icon}
                </div>
              </div>
            </AdminKpiCard>
          </Col>
        ))}
      </Row>

      <Card
        className="products-table-card"
        bordered={false}
        styles={{ body: { padding: 16 } }}
        title={
          <Space size={8}>
            <Text strong style={{ color: "#1e293b", fontSize: 15 }}>
              Product inventory
            </Text>
            <Tag bordered={false} style={{ color: "#64748b", background: "#f1f5f9" }}>
              {filteredProducts.length} items
            </Tag>
          </Space>
        }
      >
        <Row gutter={[10, 10]} style={{ marginBottom: 14 }}>
          <Col xs={24} md={10}>
            <Input
              placeholder="Search product, SKU or seller..."
              prefix={<SearchOutlined />}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              allowClear
            />
          </Col>

          <Col xs={24} sm={12} md={7}>
            <Select
              value={statusFilter}
              onChange={setStatusFilter}
              style={{ width: "100%" }}
              options={[
                { label: "All Statuses", value: "All" },
                { label: "Active", value: "Active" },
                { label: "Pending", value: "Pending" },
                { label: "Archived", value: "Archived" },
                { label: "Rejected", value: "Rejected" },
              ]}
            />
          </Col>

          <Col xs={24} sm={12} md={7}>
            <Select
              value={categoryFilter}
              onChange={setCategoryFilter}
              style={{ width: "100%" }}
              options={[
                { label: "All Categories", value: "All" },
                ...categories.map((category) => ({
                  label: category,
                  value: category,
                })),
              ]}
            />
          </Col>
        </Row>

        <Table
          rowKey="id"
          columns={columns}
          dataSource={filteredProducts}
          loading={loading}
          size="small"
          scroll={{ x: 1000 }}
          pagination={{
            pageSize: 10,
            showSizeChanger: false,
            showTotal: (total) => `${total} products`,
          }}
        />
      </Card>
    </div>
  );
}
