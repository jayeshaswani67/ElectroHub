
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  categoryApi,
  type CategoryApiItem,
  type CategoryPayload,
} from "../services/categoryApi";
import {
  Avatar,
  Badge,
  Button,
  Card,
  Col,
  Dropdown,
  Empty,
  Form,
  Input,
  Modal,
  Row,
  Select,
  Space,
  Statistic,
  Table,
  Tag,
  Tooltip,
  Typography,
  message,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import AdminKpiCard from "../components/AdminKpiCard";
import {
  AppstoreOutlined,
  DeleteOutlined,
  EditOutlined,
  FolderOutlined,
  LaptopOutlined,
  MobileOutlined,
  PlusOutlined,
  SearchOutlined,
  SettingOutlined,
  SoundOutlined,
  MoreOutlined,
  EyeOutlined,
  TagsOutlined,
  CheckCircleOutlined,
  InboxOutlined,
} from "@ant-design/icons";

const { Title, Text } = Typography;

type CategoryStatus = "Active" | "Draft";

interface Category {
  key: string;
  name: string;
  slug: string;
  description?: string;
  parent?: string;
  parentCategoryId: string | null;
  products: number;
  status: CategoryStatus;
  specifications: string[];
  children?: Category[];
}
const buildCategoryTree = (items: CategoryApiItem[]): Category[] => {
  const categoryMap = new Map<string, Category>();

  items.forEach((item) => {
    categoryMap.set(item.id, {
      key: item.id,
      name: item.name,
      slug: item.slug,
      description: item.description,
      parentCategoryId: item.parentCategoryId ?? null,
      products: item.products ?? item.productCount ?? 0,
      status: item.status,
      specifications: item.specifications ?? [],
      children: [],
    });
  });

  const roots: Category[] = [];

  items.forEach((item) => {
    const category = categoryMap.get(item.id)!;

    if (item.parentCategoryId) {
      const parent = categoryMap.get(item.parentCategoryId);

      if (parent) {
        parent.children = parent.children ?? [];
        parent.children.push(category);
        category.parent = parent.name;
      } else {
        roots.push(category);
      }
    } else {
      roots.push(category);
    }
  });

  return roots;
};

const categoryIcons: Record<string, React.ReactNode> = {
  "Computers & Laptops": <LaptopOutlined />,
  "Mobiles & Tablets": <MobileOutlined />,
  "Audio & Sound": <SoundOutlined />,
  Gaming: <AppstoreOutlined />,
  "TV & Home Entertainment": <EyeOutlined />,
  Components: <SettingOutlined />,
};

const flattenCategories = (categories: Category[]): Category[] =>
  categories.flatMap((category) => [
    category,
    ...(category.children ? flattenCategories(category.children) : []),
  ]);

const makeSlug = (value: string) =>
  value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export default function Categories() {
  const [messageApi, contextHolder] = message.useMessage();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [form] = Form.useForm();

  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      const response = await categoryApi.getAll();
      setCategories(buildCategoryTree(response));
    } catch (error) {
      messageApi.error(
        error instanceof Error ? error.message : "Failed to load categories"
      );
    } finally {
      setLoading(false);
    }
  }, [messageApi]);

  useEffect(() => {
    let active = true;

    categoryApi
      .getAll()
      .then((response) => {
        if (active) setCategories(buildCategoryTree(response));
      })
      .catch((error: unknown) => {
        if (active) {
          messageApi.error(
            error instanceof Error ? error.message : "Failed to load categories"
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [messageApi]);

  const allCategories = useMemo(
    () => flattenCategories(categories),
    [categories]
  );

  const totalProducts = allCategories.reduce(
    (total, category) => total + category.products,
    0
  );

  const activeCategories = allCategories.filter(
    (category) => category.status === "Active"
  ).length;

  const draftCategories = allCategories.filter(
    (category) => category.status === "Draft"
  ).length;

  const filteredCategories = useMemo(() => {
    const searchLower = search.toLowerCase();

    const filterTree = (items: Category[]): Category[] =>
      items
        .map((category) => {
          const filteredChildren = category.children
            ? filterTree(category.children)
            : [];

          const matchesSearch =
            category.name.toLowerCase().includes(searchLower) ||
            category.slug.toLowerCase().includes(searchLower);

          const matchesStatus =
            statusFilter === "all" || category.status === statusFilter;

          if (
            (matchesSearch && matchesStatus) ||
            filteredChildren.length > 0
          ) {
            return {
              ...category,
              children: filteredChildren,
            };
          }

          return null;
        })
        .filter(Boolean) as Category[];

    return filterTree(categories);
  }, [categories, search, statusFilter]);

  const openCreateModal = () => {
    setEditingCategory(null);
    form.resetFields();
    form.setFieldsValue({
      status: "Active",
      specifications: [],
    });
    setModalOpen(true);
  };

  const openEditModal = (category: Category) => {
    setEditingCategory(category);
    form.setFieldsValue({
      name: category.name,
      slug: category.slug,
      description: category.description,
      parent: category.parentCategoryId ?? undefined,
      status: category.status,
      specifications: category.specifications,
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      const parentCategory = values.parent
        ? allCategories.find((category) => category.key === values.parent)
        : undefined;
      const payload: CategoryPayload = {
        name: values.name.trim(),
        slug: values.slug?.trim() || makeSlug(values.name),
        description: values.description || "",
        parentCategoryId: parentCategory?.key ?? null,
        specifications: values.specifications || [],
        status: values.status,
      };

      setSaving(true);

      if (editingCategory) {
        await categoryApi.update(editingCategory.key, payload);
      } else {
        await categoryApi.create(payload);
      }

      setModalOpen(false);
      form.resetFields();
      setEditingCategory(null);
      setSearch("");
      setStatusFilter("all");
      setCurrentPage(1);
      await fetchCategories();
      messageApi.success(
        editingCategory
          ? "Category updated successfully"
          : "Category created successfully"
      );
    } catch (error) {
      if (error instanceof Error && !("errorFields" in error)) {
        messageApi.error(error.message || "Failed to save category");
      }
      // Ant Design displays form validation errors automatically.
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (category: Category) => {
    Modal.confirm({
      title: "Delete category?",
      content: `Are you sure you want to delete "${category.name}"?`,
      okText: "Delete",
      okButtonProps: { danger: true },
      cancelText: "Cancel",
      onOk: async () => {
        try {
          await categoryApi.delete(category.key);
          setSearch("");
          setStatusFilter("all");
          setCurrentPage(1);
          await fetchCategories();
          messageApi.success("Category deleted successfully");
        } catch (error) {
          messageApi.error(
            error instanceof Error
              ? error.message
              : "Failed to delete category"
          );
        }
      },
    });
  };

  const columns: ColumnsType<Category> = [
    {
      title: "CATEGORY",
      dataIndex: "name",
      key: "name",
      width: 280,
      render: (_, record) => (
        <Space size={12}>
          <Avatar
            shape="square"
            size={38}
            style={{
              background: "#f0f5ff",
              color: "#3b5bdb",
              borderRadius: 10,
            }}
            icon={categoryIcons[record.name] || <FolderOutlined />}
          />
          <div>
            <Text strong style={{ fontSize: 14 }}>
              {record.name}
            </Text>
            <div>
              <Text type="secondary" style={{ fontSize: 12 }}>
                {record.slug}
              </Text>
            </div>
          </div>
        </Space>
      ),
    },
    {
      title: "PARENT CATEGORY",
      dataIndex: "parent",
      key: "parent",
      width: 200,
      render: (parent) =>
        parent ? (
          <Text type="secondary">{parent}</Text>
        ) : (
          <Tag color="blue">Root category</Tag>
        ),
    },
    {
      title: "PRODUCTS",
      dataIndex: "products",
      key: "products",
      width: 120,
      render: (products) => (
        <Text strong>{products.toLocaleString("en-IN")}</Text>
      ),
    },
    {
      title: "SPECIFICATIONS",
      dataIndex: "specifications",
      key: "specifications",
      width: 240,
      render: (specifications: string[]) => (
        <Space wrap size={[4, 4]}>
          {specifications.slice(0, 2).map((specification) => (
            <Tag key={specification}>{specification}</Tag>
          ))}
          {specifications.length > 2 && (
            <Tooltip title={specifications.join(", ")}>
              <Tag>+{specifications.length - 2}</Tag>
            </Tooltip>
          )}
        </Space>
      ),
    },
    {
      title: "STATUS",
      dataIndex: "status",
      key: "status",
      width: 130,
      render: (status: CategoryStatus) => (
        <Badge
          status={status === "Active" ? "success" : "default"}
          text={
            <Text
              style={{
                color: status === "Active" ? "#389e0d" : "#8c8c8c",
                fontSize: 13,
              }}
            >
              {status}
            </Text>
          }
        />
      ),
    },
    {
      title: "",
      key: "actions",
      width: 90,
      align: "right",
      render: (_, record) => (
        <Dropdown
          menu={{
            items: [
              {
                key: "edit",
                label: "Edit category",
                icon: <EditOutlined />,
                onClick: () => openEditModal(record),
              },
              {
                key: "delete",
                label: "Delete category",
                icon: <DeleteOutlined />,
                danger: true,
                onClick: () => handleDelete(record),
              },
            ],
          }}
          trigger={["click"]}
        >
          <Button type="text" icon={<MoreOutlined />} />
        </Dropdown>
      ),
    },
  ];

  return (
    <div className="categories-page">
      <style>{`
        .categories-page {
          box-sizing: border-box;
          min-width: 0;
          min-height: 100%;
          padding: 24px;
          background: #f5f7fb;
        }

        .categories-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 16px;
          margin-bottom: 24px;
        }

        .categories-table-card {
          min-width: 0;
        }

        .category-table-toolbar {
          display: flex;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 16px;
          margin-bottom: 20px;
          min-width: 0;
        }

        .category-filters {
          min-width: 0;
        }

        .category-search {
          width: 230px;
        }

        .category-status-filter {
          width: 140px;
        }

        @media (max-width: 640px) {
          .categories-page {
            padding: 16px;
          }

          .categories-header {
            align-items: stretch;
            flex-direction: column;
          }

          .category-add-button {
            width: 100%;
          }

          .category-table-toolbar {
            flex-direction: column;
          }

          .category-filters.ant-space {
            width: 100%;
            align-items: stretch;
            flex-direction: column;
          }

          .category-filters .ant-space-item,
          .category-search,
          .category-status-filter {
            width: 100%;
          }

          .categories-table-card .ant-card-body {
            padding: 12px !important;
          }
        }

        @media (max-width: 420px) {
          .categories-page {
            padding: 12px;
          }
        }
      `}</style>
      {contextHolder}
      {/* Header */}
      <div
        className="categories-header"
      >
        <div>
          <Space align="center">
            <Title level={2} style={{ margin: 0 }}>
              Categories
            </Title>
          </Space>
          <Text type="secondary" style={{ display: "block" }}>
            Organize your electronics catalog and manage category specifications.
          </Text>
        </div>

        <Button
          type="primary"
          icon={<PlusOutlined />}
          size="large"
          onClick={openCreateModal}
          className="category-add-button"
          style={{ borderRadius: 8 }}
        >
          Add category
        </Button>
      </div>

      {/* Statistics */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} xl={6}>
          <AdminKpiCard bordered={false} style={{ borderRadius: 12 }}>
            <Statistic
              title="Total Categories"
              value={allCategories.length}
              prefix={<AppstoreOutlined style={{ color: "#1677ff" }} />}
            />
            <Text type="secondary" style={{ fontSize: 12 }}>
              Root and subcategories
            </Text>
          </AdminKpiCard>
        </Col>

        <Col xs={24} sm={12} xl={6}>
          <AdminKpiCard bordered={false} style={{ borderRadius: 12 }}>
            <Statistic
              title="Active Categories"
              value={activeCategories}
              prefix={<CheckCircleOutlined style={{ color: "#16a34a" }} />}
            />
            <Text type="secondary" style={{ fontSize: 12 }}>
              Available for catalog use
            </Text>
          </AdminKpiCard>
        </Col>

        <Col xs={24} sm={12} xl={6}>
          <AdminKpiCard bordered={false} style={{ borderRadius: 12 }}>
            <Statistic
              title="Draft Categories"
              value={draftCategories}
              prefix={<InboxOutlined style={{ color: "#d97706" }} />}
            />
            <Text type="secondary" style={{ fontSize: 12 }}>
              Awaiting activation
            </Text>
          </AdminKpiCard>
        </Col>

        <Col xs={24} sm={12} xl={6}>
          <AdminKpiCard bordered={false} style={{ borderRadius: 12 }}>
            <Statistic
              title="Products Categorized"
              value={totalProducts}
              prefix={<TagsOutlined style={{ color: "#722ed1" }} />}
            />
            <Text type="secondary" style={{ fontSize: 12 }}>
              Product counts from the catalog
            </Text>
          </AdminKpiCard>
        </Col>
      </Row>

      {/* Category Table */}
      <Card
        className="categories-table-card"
        bordered={false}
        style={{ borderRadius: 12 }}
        styles={{ body: { padding: 20 } }}
      >
        <div className="category-table-toolbar">
          <div>
            <Title level={4} style={{ margin: 0 }}>
              Category structure
            </Title>
            <Text type="secondary">
              Manage hierarchy, specifications and visibility.
            </Text>
          </div>

          <Space wrap className="category-filters">
            <Input
              placeholder="Search categories..."
              prefix={<SearchOutlined />}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="category-search"
              style={{ borderRadius: 8 }}
              allowClear
            />

            <Select
              value={statusFilter}
              onChange={setStatusFilter}
              className="category-status-filter"
              options={[
                { label: "All statuses", value: "all" },
                { label: "Active", value: "Active" },
                { label: "Draft", value: "Draft" },
              ]}
            />
          </Space>
        </div>

        <Table<Category>
          columns={columns}
          dataSource={filteredCategories}
          loading={loading}
          pagination={{
            current: currentPage,
            pageSize: 10,
            onChange: setCurrentPage,
            showSizeChanger: true,
            showTotal: (total) => `${total} categories`,
          }}
          rowKey="key"
          expandable={{
            defaultExpandAllRows: true,
          }}
          scroll={{ x: 1050 }}
          locale={{
            emptyText: (
              <Empty
                description="No categories found"
                image={Empty.PRESENTED_IMAGE_SIMPLE}
              />
            ),
          }}
        />
      </Card>

      {/* Create / Edit Modal */}
      <Modal
        title={
          <Space>
            <FolderOutlined />
            {editingCategory ? "Edit category" : "Create category"}
          </Space>
        }
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={handleSave}
        confirmLoading={saving}
        okText={editingCategory ? "Save changes" : "Create category"}
        width="min(640px, calc(100vw - 24px))"
        destroyOnHidden
      >
        <Form
          form={form}
          layout="vertical"
          style={{ marginTop: 24 }}
        >
          <Form.Item
            name="name"
            label="Category name"
            rules={[
              { required: true, message: "Please enter a category name" },
            ]}
          >
            <Input
              placeholder="e.g. Gaming Laptops"
              size="large"
              onChange={(e) => {
                if (!form.getFieldValue("slug")) {
                  form.setFieldValue("slug", makeSlug(e.target.value));
                }
              }}
            />
          </Form.Item>

          <Form.Item name="slug" label="URL slug">
            <Input placeholder="gaming-laptops" />
          </Form.Item>

          <Form.Item name="description" label="Description">
            <Input.TextArea
              rows={3}
              placeholder="Describe this category..."
            />
          </Form.Item>

          <Form.Item name="parent" label="Parent category">
            <Select
              allowClear
              placeholder="Select parent or leave empty for root"
              options={categories
                .filter((category) => category.key !== editingCategory?.key)
                .map((category) => ({
                  label: category.name,
                  value: category.key,
                }))}
            />
          </Form.Item>

          <Form.Item
            name="status"
            label="Status"
            rules={[{ required: true, message: "Please select a status" }]}
          >
            <Select
              options={[
                { label: "Active", value: "Active" },
                { label: "Draft", value: "Draft" },
              ]}
            />
          </Form.Item>

          <Form.Item
            name="specifications"
            label="Product specifications"
            tooltip="These attributes can be used to structure product listings and filters."
          >
            <Select
              mode="tags"
              placeholder="Add specifications: RAM, Processor, Storage..."
              tokenSeparators={[","]}
              options={[
                "Brand",
                "Processor",
                "RAM",
                "Storage",
                "GPU",
                "VRAM",
                "Display Size",
                "Resolution",
                "Battery",
                "Operating System",
                "Connectivity",
                "Warranty",
                "Compatibility",
                "Socket",
                "Cores",
                "Threads",
                "Camera",
                "Panel Type",
                "Power",
                "Frequency",
                "Interface",
              ].map((item) => ({ label: item, value: item }))}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
