
import { useState } from "react";
import "./CMS.css";
import AdminKpiCard from "../components/AdminKpiCard";
import {
  Card,
  Row,
  Col,
  Typography,
  Button,
  Space,
  Table,
  Tag,
  Input,
  Select,
  Modal,
  Form,
  Switch,
  Tabs,
  Image,
  message,
  Popconfirm,
} from "antd";

import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  PictureOutlined,
  LayoutOutlined,
  AppstoreOutlined,
  ReloadOutlined,
  GlobalOutlined,
  LinkOutlined,
} from "@ant-design/icons";

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;

type ContentStatus = "Published" | "Draft" | "Scheduled";

interface Banner {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  buttonText: string;
  buttonLink: string;
  status: ContentStatus;
  position: string;
}

interface StoreSection {
  id: string;
  title: string;
  description: string;
  type: string;
  status: ContentStatus;
  position: number;
}

interface FeaturedProduct {
  id: string;
  name: string;
  category: string;
  price: number;
  imageUrl: string;
  featured: boolean;
}

const initialBanners: Banner[] = [
  {
    id: "1",
    title: "Next-Gen Technology",
    subtitle: "Discover the latest electronics at great prices.",
    imageUrl: "https://placehold.co/1200x400/0B1727/FFFFFF?text=Next+Gen+Technology",
    buttonText: "Shop Now",
    buttonLink: "/products",
    status: "Published",
    position: "Homepage Hero",
  },
  {
    id: "2",
    title: "Upgrade Your Setup",
    subtitle: "Find laptops, accessories and gaming essentials.",
    imageUrl: "https://placehold.co/1200x400/1D4ED8/FFFFFF?text=Upgrade+Your+Setup",
    buttonText: "Explore Deals",
    buttonLink: "/products?category=laptops",
    status: "Draft",
    position: "Homepage Secondary",
  },
];

const initialSections: StoreSection[] = [
  {
    id: "1",
    title: "Trending Electronics",
    description: "Popular products customers are viewing.",
    type: "Trending Products",
    status: "Published",
    position: 1,
  },
  {
    id: "2",
    title: "Best Deals",
    description: "Discounted products and special offers.",
    type: "Promotional Products",
    status: "Published",
    position: 2,
  },
  {
    id: "3",
    title: "Shop by Category",
    description: "Browse electronics by category.",
    type: "Category Collection",
    status: "Draft",
    position: 3,
  },
];

const initialProducts: FeaturedProduct[] = [
  {
    id: "p1",
    name: "Wireless Headphones",
    category: "Audio",
    price: 2499,
    imageUrl: "https://placehold.co/100x100?text=Audio",
    featured: true,
  },
  {
    id: "p2",
    name: "Gaming Laptop",
    category: "Laptops",
    price: 74999,
    imageUrl: "https://placehold.co/100x100?text=Laptop",
    featured: false,
  },
  {
    id: "p3",
    name: "Mechanical Keyboard",
    category: "Accessories",
    price: 3999,
    imageUrl: "https://placehold.co/100x100?text=Keyboard",
    featured: true,
  },
];

const statusColor: Record<ContentStatus, string> = {
  Published: "success",
  Draft: "default",
  Scheduled: "processing",
};

const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);

export default function CMS() {
  const [banners, setBanners] = useState<Banner[]>(initialBanners);
  const [sections, setSections] = useState<StoreSection[]>(initialSections);
  const [products, setProducts] = useState<FeaturedProduct[]>(initialProducts);

  const [bannerModal, setBannerModal] = useState(false);
  const [sectionModal, setSectionModal] = useState(false);
  const [previewModal, setPreviewModal] = useState(false);

  const [editingBanner, setEditingBanner] = useState<Banner | null>(null);
  const [editingSection, setEditingSection] = useState<StoreSection | null>(null);
  const [activeBanner, setActiveBanner] = useState<Banner | null>(null);

  const [bannerForm] = Form.useForm();
  const [sectionForm] = Form.useForm();

  const publishedBanners = banners.filter(
    (banner) => banner.status === "Published"
  ).length;

  const publishedSections = sections.filter(
    (section) => section.status === "Published"
  ).length;

  const featuredProducts = products.filter(
    (product) => product.featured
  ).length;

  const openBannerModal = (banner?: Banner) => {
    setEditingBanner(banner || null);

    bannerForm.setFieldsValue(
      banner || {
        title: "",
        subtitle: "",
        imageUrl: "",
        buttonText: "Shop Now",
        buttonLink: "/products",
        status: "Draft",
        position: "Homepage Hero",
      }
    );

    setBannerModal(true);
  };

  const saveBanner = async () => {
    try {
      const values = await bannerForm.validateFields();

      if (editingBanner) {
        setBanners((current) =>
          current.map((banner) =>
            banner.id === editingBanner.id
              ? { ...banner, ...values }
              : banner
          )
        );
        message.success("Banner updated successfully");
      } else {
        setBanners((current) => [
          ...current,
          {
            id: crypto.randomUUID(),
            ...values,
          },
        ]);
        message.success("Banner created successfully");
      }

      setBannerModal(false);
      setEditingBanner(null);
      bannerForm.resetFields();
    } catch {
      // Ant Design displays field validation errors.
    }
  };

  const deleteBanner = (id: string) => {
    setBanners((current) => current.filter((banner) => banner.id !== id));
    message.success("Banner deleted");
  };

  const toggleBannerStatus = (id: string, checked: boolean) => {
    setBanners((current) =>
      current.map((banner) =>
        banner.id === id
          ? { ...banner, status: checked ? "Published" : "Draft" }
          : banner
      )
    );

    message.success(checked ? "Banner published" : "Banner moved to draft");
  };

  const openSectionModal = (section?: StoreSection) => {
    setEditingSection(section || null);

    sectionForm.setFieldsValue(
      section || {
        title: "",
        description: "",
        type: "Trending Products",
        status: "Draft",
        position: sections.length + 1,
      }
    );

    setSectionModal(true);
  };

  const saveSection = async () => {
    try {
      const values = await sectionForm.validateFields();

      if (editingSection) {
        setSections((current) =>
          current.map((section) =>
            section.id === editingSection.id
              ? { ...section, ...values }
              : section
          )
        );
        message.success("Section updated successfully");
      } else {
        setSections((current) => [
          ...current,
          {
            id: crypto.randomUUID(),
            ...values,
          },
        ]);
        message.success("Section created successfully");
      }

      setSectionModal(false);
      setEditingSection(null);
      sectionForm.resetFields();
    } catch {
      // Ant Design displays field validation errors.
    }
  };

  const deleteSection = (id: string) => {
    setSections((current) =>
      current.filter((section) => section.id !== id)
    );
    message.success("Section deleted");
  };

  const toggleFeatured = (id: string, checked: boolean) => {
    setProducts((current) =>
      current.map((product) =>
        product.id === id
          ? { ...product, featured: checked }
          : product
      )
    );
  };

  const bannerColumns = [
    {
      title: "Banner",
      key: "banner",
      render: (_: unknown, record: Banner) => (
        <Space size={12}>
          <Image
            src={record.imageUrl}
            width={78}
            height={54}
            style={{ objectFit: "cover", borderRadius: 8 }}
            fallback="https://placehold.co/90x54?text=Banner"
          />
          <Space direction="vertical" size={0}>
            <Text strong>{record.title}</Text>
            <Text type="secondary" style={{ fontSize: 12 }}>
              {record.position}
            </Text>
          </Space>
        </Space>
      ),
    },
    {
      title: "Button",
      dataIndex: "buttonText",
      key: "button",
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status: ContentStatus) => (
        <Tag color={statusColor[status]}>{status}</Tag>
      ),
    },
    {
      title: "Visible",
      key: "visible",
      render: (_: unknown, record: Banner) => (
        <Switch
          checked={record.status === "Published"}
          onChange={(checked) => toggleBannerStatus(record.id, checked)}
        />
      ),
    },
    {
      title: "Actions",
      key: "actions",
      render: (_: unknown, record: Banner) => (
        <Space>
          <Button
            icon={<EyeOutlined />}
            onClick={() => {
              setActiveBanner(record);
              setPreviewModal(true);
            }}
          />
          <Button
            icon={<EditOutlined />}
            onClick={() => openBannerModal(record)}
          />
          <Popconfirm
            title="Delete this banner?"
            description="This action cannot be undone."
            onConfirm={() => deleteBanner(record.id)}
            okText="Delete"
            cancelText="Cancel"
          >
            <Button danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const sectionColumns = [
    {
      title: "Section",
      key: "section",
      render: (_: unknown, record: StoreSection) => (
        <Space direction="vertical" size={2}>
          <Text strong>{record.title}</Text>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {record.description}
          </Text>
        </Space>
      ),
    },
    {
      title: "Section Type",
      dataIndex: "type",
      key: "type",
      render: (type: string) => <Tag color="blue">{type}</Tag>,
    },
    {
      title: "Position",
      dataIndex: "position",
      key: "position",
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status: ContentStatus) => (
        <Tag color={statusColor[status]}>{status}</Tag>
      ),
    },
    {
      title: "Actions",
      key: "actions",
      render: (_: unknown, record: StoreSection) => (
        <Space>
          <Button
            icon={<EditOutlined />}
            onClick={() => openSectionModal(record)}
          />
          <Popconfirm
            title="Delete this section?"
            onConfirm={() => deleteSection(record.id)}
          >
            <Button danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const productColumns = [
    {
      title: "Product",
      key: "product",
      render: (_: unknown, record: FeaturedProduct) => (
        <Space size={12}>
          <Image
            src={record.imageUrl}
            width={46}
            height={46}
            style={{ objectFit: "cover", borderRadius: 8 }}
          />
          <Space direction="vertical" size={0}>
            <Text strong>{record.name}</Text>
            <Text type="secondary" style={{ fontSize: 12 }}>
              {record.category}
            </Text>
          </Space>
        </Space>
      ),
    },
    {
      title: "Price",
      dataIndex: "price",
      key: "price",
      render: (price: number) => formatPrice(price),
    },
    {
      title: "Featured",
      key: "featured",
      render: (_: unknown, record: FeaturedProduct) => (
        <Switch
          checked={record.featured}
          onChange={(checked) => toggleFeatured(record.id, checked)}
        />
      ),
    },
  ];

  const tabs = [
    {
      key: "banners",
      label: (
        <span>
          <PictureOutlined /> Banners
        </span>
      ),
      children: (
        <Card bordered={false} className="cms-card">
          <div className="cms-table-heading">
            <div>
              <Title level={5}>Homepage banners</Title>
              <Text type="secondary">
                Manage hero banners and promotional artwork.
              </Text>
            </div>

            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => openBannerModal()}
            >
              Add Banner
            </Button>
          </div>

          <Table
            rowKey="id"
            columns={bannerColumns}
            dataSource={banners}
            pagination={{ pageSize: 5 }}
            scroll={{ x: 800 }}
          />
        </Card>
      ),
    },
    {
      key: "sections",
      label: (
        <span>
          <LayoutOutlined /> Homepage Sections
        </span>
      ),
      children: (
        <Card bordered={false} className="cms-card">
          <div className="cms-table-heading">
            <div>
              <Title level={5}>Storefront sections</Title>
              <Text type="secondary">
                Organize the sections displayed on your homepage.
              </Text>
            </div>

            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => openSectionModal()}
            >
              Add Section
            </Button>
          </div>

          <Table
            rowKey="id"
            columns={sectionColumns}
            dataSource={sections}
            pagination={false}
            scroll={{ x: 800 }}
          />
        </Card>
      ),
    },
    {
      key: "products",
      label: (
        <span>
          <AppstoreOutlined /> Featured Products
        </span>
      ),
      children: (
        <Card bordered={false} className="cms-card">
          <div className="cms-table-heading">
            <div>
              <Title level={5}>Featured products</Title>
              <Text type="secondary">
                Choose which products appear in featured storefront areas.
              </Text>
            </div>
          </div>

          <Table
            rowKey="id"
            columns={productColumns}
            dataSource={products}
            pagination={false}
            scroll={{ x: 600 }}
          />
        </Card>
      ),
    },
  ];

  const publishedCount = publishedBanners + publishedSections;

  return (
    <div className="cms-page">
      {/* Header */}
      <div className="cms-header">
        <div>
          <Title level={2}>Storefront CMS</Title>
          <Text type="secondary">
            Manage your marketplace homepage and storefront content.
          </Text>
        </div>

        <Space wrap>
          <Button
            icon={<EyeOutlined />}
            onClick={() => {
              const banner = banners.find(
                (item) => item.status === "Published"
              );

              if (banner) {
                setActiveBanner(banner);
                setPreviewModal(true);
              } else {
                message.info("Publish a banner to preview it.");
              }
            }}
          >
            Preview Storefront
          </Button>

          <Button
            icon={<ReloadOutlined />}
            onClick={() => {
              setBanners(initialBanners);
              setSections(initialSections);
              setProducts(initialProducts);
              message.success("Demo content restored");
            }}
          >
            Reset Demo
          </Button>
        </Space>
      </div>

      {/* KPI Cards */}
      <Row gutter={[12, 16]} className="cms-kpis">
        <Col xs={24} sm={12} xl={6}>
          <AdminKpiCard bordered={false} className="cms-kpi-card">
            <div className="cms-kpi-inner">
              <div>
                <Text type="secondary">Total Banners</Text>
                <Title level={3}>{banners.length}</Title>
                <Text type="secondary">Homepage campaigns</Text>
              </div>
              <div className="cms-icon cms-blue">
                <PictureOutlined />
              </div>
            </div>
          </AdminKpiCard>
        </Col>

        <Col xs={24} sm={12} xl={6}>
          <AdminKpiCard bordered={false} className="cms-kpi-card">
            <div className="cms-kpi-inner">
              <div>
                <Text type="secondary">Published Content</Text>
                <Title level={3}>{publishedCount}</Title>
                <Text type="secondary">Live banners and sections</Text>
              </div>
              <div className="cms-icon cms-green">
                <GlobalOutlined />
              </div>
            </div>
          </AdminKpiCard>
        </Col>

        <Col xs={24} sm={12} xl={6}>
          <AdminKpiCard bordered={false} className="cms-kpi-card">
            <div className="cms-kpi-inner">
              <div>
                <Text type="secondary">Homepage Sections</Text>
                <Title level={3}>{sections.length}</Title>
                <Text type="secondary">Content blocks</Text>
              </div>
              <div className="cms-icon cms-purple">
                <LayoutOutlined />
              </div>
            </div>
          </AdminKpiCard>
        </Col>

        <Col xs={24} sm={12} xl={6}>
          <AdminKpiCard bordered={false} className="cms-kpi-card">
            <div className="cms-kpi-inner">
              <div>
                <Text type="secondary">Featured Products</Text>
                <Title level={3}>{featuredProducts}</Title>
                <Text type="secondary">Highlighted products</Text>
              </div>
              <div className="cms-icon cms-orange">
                <AppstoreOutlined />
              </div>
            </div>
          </AdminKpiCard>
        </Col>
      </Row>

      {/* Main Content */}
      <Card bordered={false} className="cms-main-card">
        <div className="cms-main-heading">
          <div>
            <Title level={4}>Content Management</Title>
            <Text type="secondary">
              Control the content customers see on your storefront.
            </Text>
          </div>

          <Tag color="processing">Demo mode · Local state</Tag>
        </div>

        <Tabs items={tabs} />
      </Card>

      {/* Banner Form */}
      <Modal
        title={editingBanner ? "Edit Banner" : "Create Banner"}
        open={bannerModal}
        onCancel={() => setBannerModal(false)}
        onOk={saveBanner}
        okText={editingBanner ? "Save Changes" : "Create Banner"}
        width={650}
        destroyOnClose
      >
        <Form form={bannerForm} layout="vertical">
          <Form.Item
            name="title"
            label="Banner Title"
            rules={[{ required: true, message: "Enter banner title" }]}
          >
            <Input placeholder="Example: Next-Gen Technology" />
          </Form.Item>

          <Form.Item name="subtitle" label="Subtitle">
            <TextArea rows={2} placeholder="Write a short promotional message" />
          </Form.Item>

          <Form.Item
            name="imageUrl"
            label="Banner Image URL"
            rules={[
              { required: true, message: "Enter an image URL" },
              { type: "url", message: "Enter a valid image URL" },
            ]}
          >
            <Input placeholder="https://example.com/banner.jpg" />
          </Form.Item>

          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="buttonText" label="Button Text">
                <Input placeholder="Shop Now" />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item name="buttonLink" label="Button Link">
                <Input prefix={<LinkOutlined />} placeholder="/products" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="position" label="Placement">
            <Select
              options={[
                { label: "Homepage Hero", value: "Homepage Hero" },
                { label: "Homepage Secondary", value: "Homepage Secondary" },
                { label: "Promotional Strip", value: "Promotional Strip" },
              ]}
            />
          </Form.Item>

          <Form.Item name="status" label="Publication Status">
            <Select
              options={[
                { label: "Draft", value: "Draft" },
                { label: "Published", value: "Published" },
                { label: "Scheduled", value: "Scheduled" },
              ]}
            />
          </Form.Item>
        </Form>
      </Modal>

      {/* Section Form */}
      <Modal
        title={editingSection ? "Edit Section" : "Create Homepage Section"}
        open={sectionModal}
        onCancel={() => setSectionModal(false)}
        onOk={saveSection}
        okText={editingSection ? "Save Changes" : "Create Section"}
        destroyOnClose
      >
        <Form form={sectionForm} layout="vertical">
          <Form.Item
            name="title"
            label="Section Title"
            rules={[{ required: true, message: "Enter section title" }]}
          >
            <Input placeholder="Example: Trending Electronics" />
          </Form.Item>

          <Form.Item name="description" label="Description">
            <TextArea rows={3} placeholder="Describe this storefront section" />
          </Form.Item>

          <Form.Item name="type" label="Section Type">
            <Select
              options={[
                { label: "Trending Products", value: "Trending Products" },
                { label: "Promotional Products", value: "Promotional Products" },
                { label: "Category Collection", value: "Category Collection" },
                { label: "New Arrivals", value: "New Arrivals" },
                { label: "Custom Content", value: "Custom Content" },
              ]}
            />
          </Form.Item>

          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="position" label="Display Order">
                <Input type="number" min={1} />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item name="status" label="Status">
                <Select
                  options={[
                    { label: "Draft", value: "Draft" },
                    { label: "Published", value: "Published" },
                    { label: "Scheduled", value: "Scheduled" },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>

      {/* Banner Preview */}
      <Modal
        title="Storefront Banner Preview"
        open={previewModal}
        onCancel={() => setPreviewModal(false)}
        footer={[
          <Button key="close" onClick={() => setPreviewModal(false)}>
            Close Preview
          </Button>,
        ]}
        width={850}
      >
        {activeBanner && (
          <div className="cms-preview">
            <Image
              src={activeBanner.imageUrl}
              preview={false}
              width="100%"
              style={{
                height: 260,
                objectFit: "cover",
                borderRadius: 12,
              }}
              fallback="https://placehold.co/1200x400?text=Banner+Preview"
            />

            <div className="cms-preview-content">
              <Title level={3}>{activeBanner.title}</Title>
              <Paragraph>{activeBanner.subtitle}</Paragraph>
              <Button type="primary">{activeBanner.buttonText}</Button>
              <Text type="secondary">
                Destination: {activeBanner.buttonLink}
              </Text>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
