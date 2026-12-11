
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Button,
  Checkbox,
  Form,
  Input,
  Space,
  Typography,
  message,
} from "antd";
import {
  LockOutlined,
  MailOutlined,
  ShoppingOutlined,
  SafetyCertificateOutlined,
  ArrowRightOutlined,
} from "@ant-design/icons";
import { loginAdmin } from "../services/auth.service";

const { Title, Text } = Typography;

interface LoginValues {
  email: string;
  password: string;
  remember?: boolean;
}

export default function Login() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  const handleLogin = async (values: LoginValues) => {
    setLoading(true);

    try {
      const data = await loginAdmin({
        email: values.email.trim(),
        password: values.password,
      });

      if (!data.accessToken) {
        throw new Error("Authentication token was not returned.");
      }

      // Only allow Admin accounts into this panel.
      if (data.role?.toLowerCase() !== "admin") {
        throw new Error(
          "Access denied. Only administrators can access this panel."
        );
      }

      localStorage.setItem("accessToken", data.accessToken);

      if (data.userId) {
        localStorage.setItem("userId", data.userId);
      }

      if (data.fullName) {
        localStorage.setItem("userName", data.fullName);
      }

      if (data.email) {
        localStorage.setItem("userEmail", data.email);
      }

      localStorage.setItem("userRole", data.role);

      message.success("Welcome to your admin dashboard!");

      navigate("/admin/dashboard", { replace: true });
    } catch (error) {
      message.error(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        background: "#F5F7FA",
        fontFamily: "Inter, sans-serif",
      }}
    >
      {/* LEFT BRAND PANEL */}
      <div
        style={{
          width: "48%",
          minHeight: "100vh",
          background: "#0B1727",
          padding: "48px 56px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          color: "#FFFFFF",
        }}
        className="admin-login-brand"
      >
        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: "#2563EB",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 23,
            }}
          >
            <ShoppingOutlined />
          </div>

          <div>
            <Title
              level={4}
              style={{ color: "#FFFFFF", margin: 0 }}
            >
              Electro<span style={{ color: "#60A5FA" }}>Hub</span>
            </Title>

            <Text style={{ color: "#94A3B8", fontSize: 11 }}>
              MARKETPLACE MANAGEMENT
            </Text>
          </div>
        </div>

        {/* Brand Content */}
        <div style={{ maxWidth: 490 }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "8px 12px",
              borderRadius: 30,
              background: "#172B45",
              marginBottom: 24,
            }}
          >
            <SafetyCertificateOutlined style={{ color: "#60A5FA" }} />

            <Text style={{ color: "#BFDBFE", fontSize: 12 }}>
              Secure administration portal
            </Text>
          </div>

          <Title
            level={1}
            style={{
              color: "#FFFFFF",
              fontSize: 42,
              lineHeight: 1.2,
              marginBottom: 18,
            }}
          >
            Manage your marketplace with confidence.
          </Title>

          <Text
            style={{
              color: "#94A3B8",
              fontSize: 15,
              lineHeight: 1.8,
            }}
          >
            A centralized workspace to monitor products, manage sellers,
            track orders and oversee your electronics marketplace.
          </Text>

          {/* Feature Cards */}
          <div style={{ marginTop: 40, display: "grid", gap: 14 }}>
            {[
              {
                icon: "📦",
                title: "Product Management",
                description: "Monitor marketplace product listings.",
              },
              {
                icon: "🛍️",
                title: "Order Monitoring",
                description: "Keep track of customer orders.",
              },
              {
                icon: "👥",
                title: "Seller Management",
                description: "Oversee your marketplace sellers.",
              },
            ].map((item) => (
              <div
                key={item.title}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  padding: 15,
                  border: "1px solid #263950",
                  borderRadius: 12,
                  background: "#102238",
                }}
              >
                <div
                  style={{
                    width: 42,
                    height: 42,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: 10,
                    background: "#1D3554",
                    fontSize: 20,
                  }}
                >
                  {item.icon}
                </div>

                <div>
                  <Text
                    strong
                    style={{ color: "#F8FAFC", display: "block" }}
                  >
                    {item.title}
                  </Text>

                  <Text style={{ color: "#94A3B8", fontSize: 12 }}>
                    {item.description}
                  </Text>
                </div>
              </div>
            ))}
          </div>
        </div>

        <Text style={{ color: "#64748B", fontSize: 12 }}>
          © {new Date().getFullYear()} ElectroHub. Admin portal.
        </Text>
      </div>

      {/* RIGHT LOGIN PANEL */}
      <div
        style={{
          flex: 1,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 32,
        }}
      >
        <div style={{ width: "100%", maxWidth: 430 }}>
          <div style={{ marginBottom: 34 }}>
            <div
              style={{
                width: 54,
                height: 54,
                borderRadius: 15,
                background: "#EFF6FF",
                color: "#2563EB",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 25,
                marginBottom: 24,
              }}
            >
              <LockOutlined />
            </div>

            <Title
              level={2}
              style={{
                color: "#1E293B",
                fontWeight: 700,
                marginBottom: 8,
              }}
            >
              Welcome back
            </Title>

            <Text style={{ color: "#64748B", fontSize: 14 }}>
              Sign in to access your administration dashboard.
            </Text>
          </div>

          <Form
            form={form}
            layout="vertical"
            requiredMark={false}
            onFinish={handleLogin}
            initialValues={{ remember: true }}
            size="large"
          >
            <Form.Item
              label={
                <Text strong style={{ color: "#334155" }}>
                  Email address
                </Text>
              }
              name="email"
              rules={[
                { required: true, message: "Please enter your email." },
                { type: "email", message: "Enter a valid email address." },
              ]}
            >
              <Input
                prefix={
                  <MailOutlined style={{ color: "#94A3B8" }} />
                }
                placeholder="admin@example.com"
                autoComplete="username"
                style={{
                  height: 48,
                  borderRadius: 10,
                }}
              />
            </Form.Item>

            <Form.Item
              label={
                <Text strong style={{ color: "#334155" }}>
                  Password
                </Text>
              }
              name="password"
              rules={[
                { required: true, message: "Please enter your password." },
              ]}
            >
              <Input.Password
                prefix={
                  <LockOutlined style={{ color: "#94A3B8" }} />
                }
                placeholder="Enter your password"
                autoComplete="current-password"
                style={{
                  height: 48,
                  borderRadius: 10,
                }}
              />
            </Form.Item>

            <Form.Item name="remember" valuePropName="checked">
              <Checkbox>
                <Text style={{ color: "#64748B", fontSize: 13 }}>
                  Remember me
                </Text>
              </Checkbox>
            </Form.Item>

            <Form.Item style={{ marginBottom: 18 }}>
              <Button
                type="primary"
                htmlType="submit"
                block
                loading={loading}
                icon={!loading && <ArrowRightOutlined />}
                iconPosition="end"
                style={{
                  height: 50,
                  borderRadius: 10,
                  background: "#2563EB",
                  fontWeight: 600,
                  boxShadow: "0 5px 12px rgba(37,99,235,0.18)",
                }}
              >
                Sign in to Dashboard
              </Button>
            </Form.Item>
          </Form>

          <div
            style={{
              padding: 14,
              borderRadius: 10,
              background: "#EFF6FF",
              border: "1px solid #DBEAFE",
              marginTop: 24,
            }}
          >
            <Space align="start">
              <SafetyCertificateOutlined
                style={{ color: "#2563EB", marginTop: 3 }}
              />

              <div>
                <Text
                  strong
                  style={{
                    color: "#1E40AF",
                    fontSize: 12,
                    display: "block",
                  }}
                >
                  Protected administrator access
                </Text>

                <Text style={{ color: "#64748B", fontSize: 12 }}>
                  Only accounts with the Admin role can enter this panel.
                </Text>
              </div>
            </Space>
          </div>

          <div style={{ textAlign: "center", marginTop: 32 }}>
            <Text style={{ color: "#94A3B8", fontSize: 12 }}>
              Secure login · Authorized personnel only
            </Text>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .admin-login-brand {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}
