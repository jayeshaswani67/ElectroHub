
import {
  Card,
  Row,
  Col,
  Typography,
  Input,
  Select,
  Switch,
  Button,
  Space,
  Divider,
  Avatar,
  Form,
  message,
} from "antd";

import {
  SettingOutlined,
  UserOutlined,
  SafetyOutlined,
  BellOutlined,
  ShopOutlined,
  SaveOutlined,
  LockOutlined,
  MailOutlined,
  GlobalOutlined,
  DatabaseOutlined,
} from "@ant-design/icons";

import { useEffect, useState } from "react";

const { Title, Text } = Typography;

const STORAGE_KEY = "marketplaceAdminSettings";

interface AdminSettings {
  storeName: string;
  supportEmail: string;
  currency: string;
  timezone: string;
  language: string;
  adminName: string;
  adminEmail: string;
  emailNotifications: boolean;
  orderNotifications: boolean;
  sellerNotifications: boolean;
  lowStockNotifications: boolean;
  twoFactorEnabled: boolean;
  maintenanceMode: boolean;
}

const defaultSettings: AdminSettings = {
  storeName: "Electronics Marketplace",
  supportEmail: "support@example.com",
  currency: "INR",
  timezone: "Asia/Kolkata",
  language: "English",
  adminName: "",
  adminEmail: "",
  emailNotifications: true,
  orderNotifications: true,
  sellerNotifications: true,
  lowStockNotifications: false,
  twoFactorEnabled: false,
  maintenanceMode: false,
};

const cardStyle = {
  borderRadius: 14,
  border: "none",
  boxShadow: "0 2px 10px rgba(15,23,42,0.04)",
};

const sectionTitleStyle = {
  color: "#1E293B",
  fontSize: 16,
  fontWeight: 650,
  margin: 0,
};

export default function Settings() {
  const [settings, setSettings] =
    useState<AdminSettings>(defaultSettings);

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved) {
      try {
        setSettings({
          ...defaultSettings,
          ...JSON.parse(saved),
        });
      } catch {
        message.error("Could not load saved settings.");
      }
    }

    const userName = localStorage.getItem("adminName");
    const userEmail = localStorage.getItem("adminEmail");

    setSettings((current) => ({
      ...current,
      adminName: current.adminName || userName || "",
      adminEmail: current.adminEmail || userEmail || "",
    }));
  }, []);

  const updateSetting = <K extends keyof AdminSettings>(
    key: K,
    value: AdminSettings[K]
  ) => {
    setSettings((current) => ({
      ...current,
      [key]: value,
    }));
  };

  const saveSettings = () => {
    setSaving(true);

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(settings)
      );

      message.success("Settings saved successfully.");
    } catch {
      message.error("Unable to save settings.");
    } finally {
      setSaving(false);
    }
  };

  const resetSettings = () => {
    setSettings(defaultSettings);
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(defaultSettings)
    );

    message.success("Settings reset to defaults.");
  };

  const sectionHeader = (
    icon: React.ReactNode,
    title: string,
    description: string,
    background: string,
    color: string
  ) => (
    <Space align="start" size={12} style={{ marginBottom: 22 }}>
      <div
        style={{
          width: 42,
          height: 42,
          borderRadius: 12,
          background,
          color,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 19,
        }}
      >
        {icon}
      </div>

      <div>
        <Title level={5} style={sectionTitleStyle}>
          {title}
        </Title>

        <Text style={{ color: "#64748B", fontSize: 12 }}>
          {description}
        </Text>
      </div>
    </Space>
  );

  const preferenceRow = (
    title: string,
    description: string,
    key: keyof AdminSettings,
    disabled = false
  ) => (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 16,
        padding: "14px 0",
        borderBottom: "1px solid #F1F5F9",
      }}
    >
      <div>
        <Text strong style={{ color: "#334155", fontSize: 13 }}>
          {title}
        </Text>

        <div>
          <Text style={{ color: "#94A3B8", fontSize: 12 }}>
            {description}
          </Text>
        </div>
      </div>

      <Switch
        checked={Boolean(settings[key])}
        disabled={disabled}
        onChange={(checked) =>
          updateSetting(key, checked as AdminSettings[typeof key])
        }
      />
    </div>
  );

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
          <Title
            level={2}
            style={{
              margin: 0,
              color: "#1E293B",
              fontWeight: 700,
            }}
          >
            Settings
          </Title>

          <Text style={{ color: "#64748B", fontSize: 13 }}>
            Manage your marketplace and administrator preferences.
          </Text>
        </div>

        <Space>
          <Button
            onClick={resetSettings}
            style={{ borderRadius: 9, height: 42 }}
          >
            Reset
          </Button>

          <Button
            type="primary"
            icon={<SaveOutlined />}
            loading={saving}
            onClick={saveSettings}
            style={{
              borderRadius: 9,
              height: 42,
              background: "#0B1727",
            }}
          >
            Save Changes
          </Button>
        </Space>
      </div>

      <Row gutter={[20, 20]}>
        {/* Left Column */}
        <Col xs={24} xl={16}>
          <Space direction="vertical" size={20} style={{ width: "100%" }}>
            {/* General Settings */}
            <Card style={cardStyle} bodyStyle={{ padding: 24 }}>
              {sectionHeader(
                <SettingOutlined />,
                "General Settings",
                "Basic information about your marketplace.",
                "#EFF6FF",
                "#3B82F6"
              )}

              <Form layout="vertical">
                <Row gutter={16}>
                  <Col xs={24} md={12}>
                    <Form.Item label="Marketplace Name">
                      <Input
                        size="large"
                        value={settings.storeName}
                        onChange={(e) =>
                          updateSetting("storeName", e.target.value)
                        }
                        prefix={<ShopOutlined />}
                      />
                    </Form.Item>
                  </Col>

                  <Col xs={24} md={12}>
                    <Form.Item label="Support Email">
                      <Input
                        size="large"
                        value={settings.supportEmail}
                        onChange={(e) =>
                          updateSetting("supportEmail", e.target.value)
                        }
                        prefix={<MailOutlined />}
                      />
                    </Form.Item>
                  </Col>

                  <Col xs={24} md={12}>
                    <Form.Item label="Currency">
                      <Select
                        size="large"
                        value={settings.currency}
                        onChange={(value) =>
                          updateSetting("currency", value)
                        }
                        options={[
                          { label: "Indian Rupee (INR)", value: "INR" },
                          { label: "US Dollar (USD)", value: "USD" },
                          { label: "Euro (EUR)", value: "EUR" },
                        ]}
                      />
                    </Form.Item>
                  </Col>

                  <Col xs={24} md={12}>
                    <Form.Item label="Timezone">
                      <Select
                        size="large"
                        value={settings.timezone}
                        onChange={(value) =>
                          updateSetting("timezone", value)
                        }
                        options={[
                          {
                            label: "India Standard Time",
                            value: "Asia/Kolkata",
                          },
                          {
                            label: "UTC",
                            value: "UTC",
                          },
                          {
                            label: "US Eastern Time",
                            value: "America/New_York",
                          },
                        ]}
                      />
                    </Form.Item>
                  </Col>

                  <Col xs={24} md={12}>
                    <Form.Item label="Language">
                      <Select
                        size="large"
                        value={settings.language}
                        onChange={(value) =>
                          updateSetting("language", value)
                        }
                        options={[
                          { label: "English", value: "English" },
                          { label: "Hindi", value: "Hindi" },
                        ]}
                      />
                    </Form.Item>
                  </Col>
                </Row>
              </Form>
            </Card>

            {/* Admin Profile */}
            <Card style={cardStyle} bodyStyle={{ padding: 24 }}>
              {sectionHeader(
                <UserOutlined />,
                "Administrator Profile",
                "Your account information and contact details.",
                "#F5F3FF",
                "#8B5CF6"
              )}

              <Space
                align="center"
                size={16}
                style={{ marginBottom: 24 }}
              >
                <Avatar
                  size={64}
                  style={{
                    background: "#DBEAFE",
                    color: "#2563EB",
                    fontSize: 24,
                  }}
                  icon={<UserOutlined />}
                />

                <div>
                  <Text strong style={{ color: "#1E293B" }}>
                    {settings.adminName || "Administrator"}
                  </Text>

                  <div>
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      Marketplace Administrator
                    </Text>
                  </div>
                </div>
              </Space>

              <Row gutter={16}>
                <Col xs={24} md={12}>
                  <Form.Item label="Full Name">
                    <Input
                      size="large"
                      value={settings.adminName}
                      onChange={(e) =>
                        updateSetting("adminName", e.target.value)
                      }
                      placeholder="Enter your name"
                    />
                  </Form.Item>
                </Col>

                <Col xs={24} md={12}>
                  <Form.Item label="Email Address">
                    <Input
                      size="large"
                      value={settings.adminEmail}
                      onChange={(e) =>
                        updateSetting("adminEmail", e.target.value)
                      }
                      placeholder="Enter your email"
                    />
                  </Form.Item>
                </Col>
              </Row>

              <Text type="secondary" style={{ fontSize: 12 }}>
                Profile edits here are local preferences only. They do not
                update your authenticated account.
              </Text>
            </Card>

            {/* Notifications */}
            <Card style={cardStyle} bodyStyle={{ padding: 24 }}>
              {sectionHeader(
                <BellOutlined />,
                "Notification Preferences",
                "Choose which marketplace events you want to track.",
                "#FFF7ED",
                "#F59E0B"
              )}

              {preferenceRow(
                "Email Notifications",
                "Enable email notification preferences.",
                "emailNotifications"
              )}

              {preferenceRow(
                "New Order Notifications",
                "Receive alerts when a new order is placed.",
                "orderNotifications"
              )}

              {preferenceRow(
                "Seller Notifications",
                "Track seller registration and account activity.",
                "sellerNotifications"
              )}

              {preferenceRow(
                "Low Stock Alerts",
                "Track products with low inventory.",
                "lowStockNotifications"
              )}
            </Card>

            {/* Security */}
            <Card style={cardStyle} bodyStyle={{ padding: 24 }}>
              {sectionHeader(
                <SafetyOutlined />,
                "Security",
                "Review your administrator security preferences.",
                "#ECFDF5",
                "#10B981"
              )}

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 16,
                  padding: "14px 0",
                }}
              >
                <Space>
                  <LockOutlined style={{ color: "#64748B", fontSize: 18 }} />
                  <div>
                    <Text strong style={{ color: "#334155" }}>
                      Password
                    </Text>

                    <div>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        Change your account password.
                      </Text>
                    </div>
                  </div>
                </Space>

                <Button
                  onClick={() =>
                    message.info(
                      "Password change requires a backend endpoint."
                    )
                  }
                >
                  Change Password
                </Button>
              </div>

              <Divider style={{ margin: "8px 0" }} />

              {preferenceRow(
                "Two-Factor Authentication",
                "Preference only; no actual 2FA is configured.",
                "twoFactorEnabled"
              )}
            </Card>
          </Space>
        </Col>

        {/* Right Column */}
        <Col xs={24} xl={8}>
          <Space direction="vertical" size={20} style={{ width: "100%" }}>
            {/* Marketplace */}
            <Card style={cardStyle} bodyStyle={{ padding: 24 }}>
              {sectionHeader(
                <ShopOutlined />,
                "Marketplace",
                "Marketplace operational preferences.",
                "#EFF6FF",
                "#2563EB"
              )}

              {preferenceRow(
                "Maintenance Mode",
                "Preference only. Does not disable your storefront.",
                "maintenanceMode"
              )}

              <Divider />

              <Space align="start" size={12}>
                <GlobalOutlined
                  style={{ fontSize: 19, color: "#64748B" }}
                />

                <div>
                  <Text strong style={{ color: "#334155" }}>
                    Storefront
                  </Text>

                  <div>
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      Public marketplace availability is controlled by
                      your backend.
                    </Text>
                  </div>
                </div>
              </Space>
            </Card>

            {/* System Information */}
            <Card style={cardStyle} bodyStyle={{ padding: 24 }}>
              {sectionHeader(
                <DatabaseOutlined />,
                "System Information",
                "Your marketplace administration environment.",
                "#F1F5F9",
                "#64748B"
              )}

              <Space
                direction="vertical"
                size={16}
                style={{ width: "100%" }}
              >
                <div>
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    Application
                  </Text>
                  <div>
                    <Text strong>Electronics Marketplace</Text>
                  </div>
                </div>

                <div>
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    Frontend
                  </Text>
                  <div>
                    <Text strong>React + TypeScript + Ant Design</Text>
                  </div>
                </div>

                <div>
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    Backend
                  </Text>
                  <div>
                    <Text strong>ASP.NET Core 10</Text>
                  </div>
                </div>

                <div>
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    Database
                  </Text>
                  <div>
                    <Text strong>MongoDB</Text>
                  </div>
                </div>
              </Space>
            </Card>

            {/* Save Reminder */}
            <Card
              style={{
                borderRadius: 14,
                border: "1px solid #DBEAFE",
                background: "#EFF6FF",
                boxShadow: "none",
              }}
              bodyStyle={{ padding: 20 }}
            >
              <Text strong style={{ color: "#1E40AF" }}>
                Remember to save
              </Text>

              <p
                style={{
                  color: "#475569",
                  fontSize: 12,
                  margin: "8px 0 14px",
                }}
              >
                Your preference changes are not persisted until you
                select Save Changes.
              </p>

              <Button
                type="primary"
                block
                icon={<SaveOutlined />}
                onClick={saveSettings}
                loading={saving}
                style={{
                  background: "#0B1727",
                  borderRadius: 9,
                  height: 40,
                }}
              >
                Save Settings
              </Button>
            </Card>
          </Space>
        </Col>
      </Row>
    </div>
  );
}
