import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  Button,
  Card,
  Col,
  Drawer,
  Dropdown,
  Input,
  Modal,
  Row,
  Space,
  Statistic,
  Table,
  Tag,
  Typography,
  message,
  Descriptions,
} from "antd";


import type { ColumnsType } from "antd/es/table";
import AdminKpiCard from "../components/AdminKpiCard";

import {
  SearchOutlined,
  ShopOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  StopOutlined,
  MoreOutlined,
  EyeOutlined,
  CheckOutlined,
  CloseOutlined,
  FileTextOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import {
  getSellerById,
  getSellers,
  updateSeller,
} from "../services/seller.service";

const { Title, Text } = Typography;

type SellerStatus = "Pending" | "Active" | "Suspended" | "Rejected";

interface StoreProfileValues {
  StoreName: string;
  StoreDescription: string;
  SellerName: string;
  LegalName: string;
  Email: string;
  PhoneNumber: string;
  LocationAddress: string;
  City: string;
  State: string;
  Pincode: string;
  GstNumber: string;
  PanNumber: string;
}

type Seller = StoreProfileValues & {
  id: string;
  status: SellerStatus;
};

type SellerRecord = Record<string, unknown>;

const isRecord = (value: unknown): value is SellerRecord =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const firstValue = (record: SellerRecord, ...keys: string[]): unknown => {
  for (const key of keys) {
    if (record[key] !== undefined && record[key] !== null) {
      return record[key];
    }
  }
  return undefined;
};

const stringValue = (
  record: SellerRecord,
  keys: string[],
  fallback = ""
) => {
  const value = firstValue(record, ...keys);
  return typeof value === "string" || typeof value === "number"
    ? String(value)
    : fallback;
};

const normalizedKey = (key: string) =>
  key.toLowerCase().replace(/[^a-z0-9]/g, "");

const nestedRecordValue = (
  record: SellerRecord,
  keys: string[],
  fallback = ""
) => {
  const normalizedKeys = keys.map(normalizedKey);
  const records: SellerRecord[] = [record];

  for (const key of Object.keys(record)) {
    const value = record[key];
    if (isRecord(value)) records.push(value);
  }

  for (const key of [
    "seller",
    "profile",
    "business",
    "businessInfo",
    "kyc",
    "verification",
    "tax",
    "taxDetails",
    "documents",
    "identity",
    "storeProfile",
    "storeProfileValues",
  ]) {
    const value = record[key];
    if (isRecord(value)) records.push(value);
  }

  for (const current of records) {
    for (const [key, value] of Object.entries(current)) {
      if (
        normalizedKeys.includes(normalizedKey(key)) &&
        (typeof value === "string" || typeof value === "number")
      ) {
        return String(value);
      }
    }
  }

  return fallback;
};

const sellerStatus = (value: unknown): SellerStatus => {
  if (typeof value !== "string") {
    throw new Error("A seller record is missing its status.");
  }

  switch (value.toLowerCase()) {
    case "pending":
    case "pendingkyc":
    case "pending_kyc":
      return "Pending";
    case "active":
    case "approved":
      return "Active";
    case "suspended":
      return "Suspended";
    case "rejected":
      return "Rejected";
    default:
      throw new Error(`Unknown seller status: ${value}`);
  }
};

const toSeller = (value: unknown): Seller => {
  if (!isRecord(value)) {
    throw new Error("The sellers API returned an invalid seller record.");
  }

  let sellerValue = value;
  const responseData = firstValue(value, "data", "seller");
  if (isRecord(responseData)) {
    sellerValue = {
      ...value,
      ...responseData,
    };
  }
  if (isRecord(sellerValue.data)) {
    sellerValue = {
      ...sellerValue,
      ...sellerValue.data,
    };
  }

  const id =
    stringValue(sellerValue, ["id", "sellerId", "_id"]) ||
    nestedRecordValue(sellerValue, ["id", "sellerId", "_id"]);
  if (!id) {
    throw new Error("A seller record is missing its id.");
  }
  return {
    id,
    StoreName: nestedRecordValue(
      sellerValue,
      [
        "storeName",
        "shopName",
        "businessName",
        "companyName",
        "tradeName",
        "displayName",
        "name",
      ],
      id
    ),
    StoreDescription: nestedRecordValue(
      sellerValue,
      ["storeDescription", "description"],
      "—"
    ),
    SellerName: nestedRecordValue(
      sellerValue,
      ["sellerName", "ownerName", "sellerFullName", "fullName"],
      "—"
    ),
    LegalName: nestedRecordValue(
      sellerValue,
      [
        "legalName",
        "legalBusinessName",
        "businessLegalName",
        "registeredName",
      ],
      "—"
    ),
    Email: nestedRecordValue(sellerValue, ["email", "emailAddress"], "—"),
    PhoneNumber: nestedRecordValue(
      sellerValue,
      ["phoneNumber", "phone", "mobile", "mobileNumber"],
      "—"
    ),
    LocationAddress: nestedRecordValue(
      sellerValue,
      ["locationAddress", "address", "location"],
      "—"
    ),
    City: nestedRecordValue(sellerValue, ["city"], "—"),
    State: nestedRecordValue(sellerValue, ["state", "region"], "—"),
    Pincode: nestedRecordValue(
      sellerValue,
      ["pincode", "pinCode", "postalCode", "zipCode"],
      "—"
    ),
    GstNumber: nestedRecordValue(
      sellerValue,
      ["gstNumber", "gstin", "gstIn", "gstNo", "gstTin", "gst"],
      "—"
    ),
    PanNumber: nestedRecordValue(
      sellerValue,
      ["panNumber", "pan", "panNo", "panCardNumber", "panCard"],
      "—"
    ),
    status: sellerStatus(firstValue(sellerValue, "status")),
  };
};

const toSellerList = (response: unknown): Seller[] => {
  let records: unknown = response;
  if (isRecord(response)) {
    records = firstValue(response, "data", "sellers");
  }

  if (!Array.isArray(records)) {
    throw new Error("The sellers API returned an invalid response.");
  }

  return records.map(toSeller);
};

const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "Unable to complete seller request.";

const statusConfig: Record<
  SellerStatus,
  { color: string; label: string }
> = {
  Pending: { color: "gold", label: "Pending KYC" },
  Active: { color: "green", label: "Active" },
  Suspended: { color: "red", label: "Suspended" },
  Rejected: { color: "default", label: "Rejected" },
};

const Sellers = () => {
  const [sellers, setSellers] = useState<Seller[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedSeller, setSelectedSeller] = useState<Seller | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [messageApi, contextHolder] = message.useMessage();
  const detailRequestId = useRef(0);

  const fetchSellers = useCallback(async () => {
    return toSellerList(await getSellers());
  }, []);

  const loadSellers = useCallback(async () => {
    try {
      const sellers = await fetchSellers();
      setLoadError(null);
      setSellers(sellers);
    } catch (error) {
      const errorMessage = getErrorMessage(error);
      setLoadError(errorMessage);
      messageApi.error(`Unable to load sellers: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  }, [fetchSellers, messageApi]);

  useEffect(() => {
    let active = true;
    fetchSellers()
      .then((sellers) => {
        if (!active) return;
        setLoadError(null);
        setSellers(sellers);
      })
      .catch((error: unknown) => {
        if (!active) return;
        const errorMessage = getErrorMessage(error);
        setLoadError(errorMessage);
        messageApi.error(`Unable to load sellers: ${errorMessage}`);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [fetchSellers, messageApi]);

  const pendingCount = sellers.filter(
    (seller) => seller.status === "Pending"
  ).length;

  const activeCount = sellers.filter(
    (seller) => seller.status === "Active"
  ).length;

  const suspendedCount = sellers.filter(
    (seller) => seller.status === "Suspended"
  ).length;

  const filteredSellers = useMemo(() => {
    return sellers.filter((seller) => {
      const matchesFilter =
        activeFilter === "All" ||
        (activeFilter === "Pending" && seller.status === "Pending") ||
        (activeFilter === "Active" && seller.status === "Active") ||
        (activeFilter === "Suspended" &&
          seller.status === "Suspended") ||
        (activeFilter === "Rejected" && seller.status === "Rejected");

      const term = search.toLowerCase();

      const matchesSearch =
        seller.StoreName.toLowerCase().includes(term) ||
        seller.SellerName.toLowerCase().includes(term) ||
        seller.LegalName.toLowerCase().includes(term) ||
        seller.GstNumber.toLowerCase().includes(term) ||
        seller.id.toLowerCase().includes(term) ||
        seller.Email.toLowerCase().includes(term);

      return matchesFilter && matchesSearch;
    });
  }, [sellers, activeFilter, search]);

  const openSellerDrawer = async (seller: Seller) => {
    const requestId = ++detailRequestId.current;
    setSelectedSeller(seller);
    setDetailLoading(true);
    setDetailError(null);

    try {
      const detail = await getSellerById(seller.id);
      if (requestId !== detailRequestId.current) return;
      const detailSeller = toSeller(detail);
      setSelectedSeller(detailSeller);
    } catch (error) {
      if (requestId !== detailRequestId.current) return;
      const errorMessage = getErrorMessage(error);
      setDetailError(errorMessage);
      messageApi.error(`Unable to load full seller details: ${errorMessage}`);
    } finally {
      if (requestId === detailRequestId.current) {
        setDetailLoading(false);
      }
    }
  };

  const saveSeller = async (
    seller: Seller,
    update: {
      status?: SellerStatus;
      rejectionReason?: string;
    }
  ) => {
    setSaving(true);
    try {
      await updateSeller(seller.id, update);
      setSellers((prev) =>
        prev.map((current) =>
          current.id === seller.id ? { ...current, ...update } : current
        )
      );
      setSelectedSeller((current) =>
        current?.id === seller.id ? { ...current, ...update } : current
      );
      return true;
    } catch (error) {
      messageApi.error(`Unable to update seller: ${getErrorMessage(error)}`);
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleApprove = async () => {
    if (!selectedSeller) return;

    const saved = await saveSeller(selectedSeller, {
      status: "Active",
    });
    if (!saved) return;

    messageApi.success(
      `${selectedSeller.StoreName} has been approved`
    );

    setSelectedSeller(null);
  };

  const handleApproveFromTable = (seller: Seller) => {
    Modal.confirm({
      title: "Approve seller?",
      content: `Approve ${seller.StoreName}?`,
      okText: "Approve",
      onOk: async () => {
        const saved = await saveSeller(seller, {
          status: "Active",
        });
        if (!saved) {
          throw new Error("Seller approval failed.");
        }
        messageApi.success(`${seller.StoreName} has been approved`);
      },
    });
  };

  const handleReject = async () => {
    if (!selectedSeller || !rejectReason.trim()) {
      messageApi.warning("Please enter a rejection reason");
      return;
    }

    const saved = await saveSeller(selectedSeller, {
      status: "Rejected",
      rejectionReason: rejectReason.trim(),
    });
    if (!saved) return;

    messageApi.success("Seller application rejected");

    setRejectModalOpen(false);
    setRejectReason("");
    setSelectedSeller(null);
  };

  const handleSuspend = (seller: Seller) => {
    Modal.confirm({
      title: "Suspend seller?",
      content: `Suspend ${seller.StoreName}?`,
      okText: "Suspend",
      okButtonProps: { danger: true },
      onOk: async () => {
        const saved = await saveSeller(seller, { status: "Suspended" });
        if (!saved) {
          throw new Error("Seller suspension failed.");
        }
        messageApi.success("Seller suspended");
      },
    });
  };

  const columns: ColumnsType<Seller> = [
    {
      title: "STORE NAME",
      dataIndex: "StoreName",
      width: 180,
    },
    {
      title: "APPROVAL",
      key: "approval",
      width: 160,
      render: (_, record) =>
        record.status === "Pending" ? (
          <Button
            type="primary"
            icon={<CheckOutlined />}
            loading={saving}
            style={{ background: "#16A34A" }}
            onClick={(event) => {
              event.stopPropagation();
              handleApproveFromTable(record);
            }}
          >
            Approve Seller
          </Button>
        ) : (
          <Text type="secondary">—</Text>
        ),
    },
    {
      title: "STORE DESCRIPTION",
      dataIndex: "StoreDescription",
      width: 220,
    },
    {
      title: "SELLER NAME",
      dataIndex: "SellerName",
      width: 160,
    },
    {
      title: "LEGAL NAME",
      dataIndex: "LegalName",
      width: 180,
    },
    {
      title: "EMAIL",
      dataIndex: "Email",
      width: 220,
    },
    {
      title: "PHONE",
      dataIndex: "PhoneNumber",
      width: 140,
    },
    {
      title: "ADDRESS",
      dataIndex: "LocationAddress",
      width: 220,
    },
    {
      title: "CITY",
      dataIndex: "City",
      width: 120,
    },
    {
      title: "STATE",
      dataIndex: "State",
      width: 120,
    },
    {
      title: "PINCODE",
      dataIndex: "Pincode",
      width: 110,
    },
    {
      title: "GST NUMBER",
      dataIndex: "GstNumber",
      width: 160,
    },
    {
      title: "PAN NUMBER",
      dataIndex: "PanNumber",
      width: 140,
    },
    {
      title: "STATUS",
      dataIndex: "status",
      width: 140,
      render: (status: SellerStatus) => (
        <Tag color={statusConfig[status].color}>
          {statusConfig[status].label}
        </Tag>
      ),
    },
    {
      title: "",
      key: "actions",
      width: 220,
      render: (_, record) => (
        <Space>
          <Button
            size="small"
            icon={<EyeOutlined />}
            onClick={(event) => {
              event.stopPropagation();
              void openSellerDrawer(record);
            }}
          >
            Review
          </Button>
          {record.status === "Active" && (
            <Dropdown
              menu={{
                items: [
                  {
                    key: "suspend",
                    icon: <StopOutlined />,
                    label: "Suspend seller",
                    danger: true,
                  },
                ],
                onClick: () => handleSuspend(record),
              }}
              trigger={["click"]}
            >
              <Button
                type="text"
                icon={<MoreOutlined />}
                onClick={(event) => event.stopPropagation()}
              />
            </Dropdown>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div className="sellers-page">
      <style>{`
        .sellers-page {
          box-sizing: border-box;
          min-height: 100%;
          min-width: 0;
          padding: 24px;
        }

        .sellers-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          margin-bottom: 24px;
        }

        .seller-stats {
          margin-bottom: 20px;
        }

        .seller-table-card {
          overflow: hidden;
        }

        .seller-toolbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          margin-bottom: 16px;
        }

        .seller-filter-tabs {
          display: flex;
          flex-wrap: wrap;
          gap: 4px;
          border-bottom: 1px solid #f0f0f0;
        }

        .seller-filter-tab {
          padding: 8px 12px;
          border: 0;
          border-bottom: 2px solid transparent;
          margin-bottom: -1px;
          color: #64748b;
          background: transparent;
          cursor: pointer;
          font: inherit;
          white-space: nowrap;
        }

        .seller-filter-tab:hover,
        .seller-filter-tab.active {
          border-bottom-color: #1677ff;
          color: #1677ff;
        }

        .seller-search {
          max-width: 320px;
        }

        .drawer-seller-title,
        .seller-drawer-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }

        .seller-drawer-content {
          padding-bottom: 16px;
        }

        .seller-drawer .ant-drawer-content-wrapper {
          max-width: 100vw;
        }

        @media (max-width: 720px) {
          .sellers-page {
            padding: 16px;
          }

          .sellers-header,
          .seller-toolbar {
            align-items: stretch;
            flex-direction: column;
          }

          .seller-search {
            max-width: none;
          }

          .seller-filter-tabs {
            max-width: 100%;
            flex-wrap: nowrap;
            overflow-x: auto;
          }

          .seller-filter-tab {
            flex: 0 0 auto;
          }

          .seller-drawer-footer {
            flex-wrap: wrap;
          }

          .seller-drawer .ant-drawer-body {
            padding: 16px;
          }
        }

        @media (max-width: 420px) {
          .sellers-page {
            padding: 12px;
          }

          .seller-filter-tab {
            padding: 8px;
            font-size: 12px;
          }
        }
      `}</style>
      {contextHolder}

      {/* HEADER */}
      <div className="sellers-header">
        <div>
          <Title level={3} style={{ margin: 0 }}>
            Sellers
          </Title>

          <Text type="secondary">
            Manage marketplace sellers, verification and performance.
          </Text>
        </div>

        <Space>
          <Button icon={<FileTextOutlined />}>
            Export
          </Button>
        </Space>
      </div>

      {/* KPI CARDS */}
      <Row gutter={[16, 16]} className="seller-stats">
        <Col xs={24} sm={12} lg={6}>
          <AdminKpiCard>
            <Statistic
              title="Total Sellers"
              value={sellers.length}
              prefix={<ShopOutlined />}
              valueStyle={{ fontWeight: 700 }}
            />
            <Text type="secondary">Registered marketplace sellers</Text>
          </AdminKpiCard>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <AdminKpiCard>
            <Statistic
              title="Pending KYC"
              value={pendingCount}
              prefix={<ClockCircleOutlined />}
              valueStyle={{ color: "#D97706", fontWeight: 700 }}
            />
            <Text type="secondary">Awaiting verification</Text>
          </AdminKpiCard>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <AdminKpiCard>
            <Statistic
              title="Active Sellers"
              value={activeCount}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: "#16A34A", fontWeight: 700 }}
            />
            <Text type="secondary">Approved sellers</Text>
          </AdminKpiCard>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <AdminKpiCard>
            <Statistic
              title="Suspended"
              value={suspendedCount}
              prefix={<StopOutlined />}
              valueStyle={{ color: "#DC2626", fontWeight: 700 }}
            />
            <Text type="secondary">Restricted accounts</Text>
          </AdminKpiCard>
        </Col>
      </Row>

      {/* TABLE SECTION */}
      <Card className="seller-table-card">
        {loadError && (
          <Alert
            type="error"
            showIcon
            message="Could not load sellers"
            description={loadError}
            action={
              <Button
                icon={<ReloadOutlined />}
                onClick={() => {
                  setLoading(true);
                  void loadSellers();
                }}
              >
                Retry
              </Button>
            }
            style={{ marginBottom: 16 }}
          />
        )}
        <div className="seller-toolbar">
          <div className="seller-filter-tabs">
            {[
              { key: "All", label: "All Sellers" },
              { key: "Pending", label: `Pending (${pendingCount})` },
              { key: "Active", label: "Active" },
              { key: "Suspended", label: "Suspended" },
              { key: "Rejected", label: "Rejected" },
            ].map((tab) => (
              <button
                key={tab.key}
                className={`seller-filter-tab ${
                  activeFilter === tab.key ? "active" : ""
                }`}
                onClick={() => setActiveFilter(tab.key)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <Input
            prefix={<SearchOutlined />}
            placeholder="Search store, GSTIN, seller..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="seller-search"
            allowClear
          />
        </div>

        <Table<Seller>
          columns={columns}
          dataSource={filteredSellers}
          loading={loading}
          rowKey="id"
          pagination={{
            pageSize: 6,
            showSizeChanger: true,
            pageSizeOptions: [6, 10, 20],
            showTotal: (total) => `${total} sellers`,
          }}
          scroll={{ x: 2400 }}
          onRow={(record) => ({
            onClick: () => openSellerDrawer(record),
            style: { cursor: "pointer" },
          })}
        />
      </Card>

      {/* SELLER DRAWER */}
      <Drawer
        className="seller-drawer"
        title={
          <div className="drawer-seller-title">
            <div>
              <Title level={5} style={{ margin: 0 }}>
                Seller review
              </Title>
              <Text type="secondary">
                Review the seller profile before approval
              </Text>
            </div>
          </div>
        }
        open={!!selectedSeller}
        onClose={() => {
          detailRequestId.current += 1;
          setSelectedSeller(null);
          setDetailLoading(false);
          setDetailError(null);
        }}
        size={760}
        footer={
          selectedSeller?.status === "Pending" ? (
            <div className="seller-drawer-footer">
              <Button
                danger
                icon={<CloseOutlined />}
                onClick={() => setRejectModalOpen(true)}
                loading={saving}
                disabled={detailLoading || !!detailError}
              >
                Reject
              </Button>

              <Button
                type="primary"
                icon={<CheckOutlined />}
                onClick={() => void handleApprove()}
                style={{ background: "#16A34A" }}
                loading={saving}
                disabled={detailLoading || !!detailError}
              >
                Approve Seller
              </Button>
            </div>
          ) : (
            <div className="seller-drawer-footer">
              <Button
                onClick={() => setSelectedSeller(null)}
                disabled={saving}
              >
                Close
              </Button>

              {selectedSeller?.status === "Active" && (
                <Button
                  danger
                  onClick={() =>
                    selectedSeller && handleSuspend(selectedSeller)
                  }
                  loading={saving}
                >
                  Suspend Seller
                </Button>
              )}
            </div>
          )
        }
      >
        {selectedSeller && (
          <div className="seller-drawer-content">
            {detailLoading && (
              <Alert
                type="info"
                showIcon
                message="Loading full seller details..."
                style={{ marginBottom: 16 }}
              />
            )}
            {detailError && (
              <Alert
                type="error"
                showIcon
                message="Could not load full seller details"
                description={detailError}
                action={
                  <Button
                    size="small"
                    onClick={() => void openSellerDrawer(selectedSeller)}
                  >
                    Retry
                  </Button>
                }
                style={{ marginBottom: 16 }}
              />
            )}

            <Descriptions
              column={1}
              bordered
              size="small"
              labelStyle={{ width: 140 }}
            >
              <Descriptions.Item label="Store name">
                {selectedSeller.StoreName}
              </Descriptions.Item>
              <Descriptions.Item label="Store description">
                {selectedSeller.StoreDescription}
              </Descriptions.Item>
              <Descriptions.Item label="Seller name">
                {selectedSeller.SellerName}
              </Descriptions.Item>
              <Descriptions.Item label="Legal name">
                {selectedSeller.LegalName}
              </Descriptions.Item>
              <Descriptions.Item label="Email">
                {selectedSeller.Email}
              </Descriptions.Item>
              <Descriptions.Item label="Phone">
                {selectedSeller.PhoneNumber}
              </Descriptions.Item>
              <Descriptions.Item label="Location address">
                {selectedSeller.LocationAddress}
              </Descriptions.Item>
              <Descriptions.Item label="City">
                {selectedSeller.City}
              </Descriptions.Item>
              <Descriptions.Item label="State">
                {selectedSeller.State}
              </Descriptions.Item>
              <Descriptions.Item label="Pincode">
                {selectedSeller.Pincode}
              </Descriptions.Item>
              <Descriptions.Item label="GST number">
                {selectedSeller.GstNumber}
              </Descriptions.Item>
              <Descriptions.Item label="PAN number">
                {selectedSeller.PanNumber}
              </Descriptions.Item>
            </Descriptions>
          </div>
        )}
      </Drawer>

      {/* REJECTION MODAL */}
      <Modal
        title="Reject seller application"
        open={rejectModalOpen}
        onCancel={() => setRejectModalOpen(false)}
        onOk={handleReject}
        okText="Reject application"
        okButtonProps={{ danger: true }}
        confirmLoading={saving}
      >
        <Text type="secondary">
          Provide a reason so the seller understands why the
          application was rejected.
        </Text>

        <Input.TextArea
          rows={4}
          placeholder="Enter rejection reason..."
          value={rejectReason}
          onChange={(e) => setRejectReason(e.target.value)}
          style={{ marginTop: 16 }}
        />
      </Modal>
    </div>
  );
};

export default Sellers;
