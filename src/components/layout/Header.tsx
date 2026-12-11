
import React from "react";
import {
  Avatar,
  Badge,
  Button,
  Dropdown,
  Input,
  Space,
  Typography,
  Tooltip,
} from "antd";
import {
  BellOutlined,
  SearchOutlined,
  UserOutlined,
  SettingOutlined,
  LogoutOutlined,
  MenuOutlined,
  QuestionCircleOutlined,
  ShopOutlined,
  DownOutlined,
} from "@ant-design/icons";
import { useLocation, useNavigate } from "react-router-dom";

const { Text } = Typography;

interface HeaderProps {
  onMenuClick?: () => void;
}

const routeTitles: Record<string, string> = {
  "/admin/dashboard": "Dashboard",
  "/admin/sellers": "Sellers",
  "/admin/categories": "Categories",
  "/admin/products": "Products",
  "/admin/orders": "Orders",
  "/admin/disputes": "Disputes",
  "/admin/finance": "Finance & Payouts",
  "/admin/cms": "Storefront CMS",
  "/admin/settings": "Settings",
};

export default function Header({ onMenuClick }: HeaderProps) {
  const location = useLocation();
  const navigate = useNavigate();

  const currentPath = location.pathname;
  const pageTitle =
    Object.entries(routeTitles).find(
      ([path]) => currentPath === path || currentPath.startsWith(`${path}/`),
    )?.[1] ?? "Admin";

  const notificationItems = [
    {
      key: "1",
      label: (
        <div style={{ width: 280, padding: "4px 0" }}>
          <Text strong>New seller registration</Text>
          <div>
            <Text type="secondary" style={{ fontSize: 12 }}>
              TechStore India submitted KYC documents.
            </Text>
          </div>
        </div>
      ),
    },
    {
      key: "2",
      label: (
        <div style={{ width: 280, padding: "4px 0" }}>
          <Text strong>Product approval pending</Text>
          <div>
            <Text type="secondary" style={{ fontSize: 12 }}>
              12 products are waiting for review.
            </Text>
          </div>
        </div>
      ),
    },
    {
      key: "3",
      label: (
        <div style={{ width: 280, padding: "4px 0" }}>
          <Text strong>Refund request</Text>
          <div>
            <Text type="secondary" style={{ fontSize: 12 }}>
              A customer requested a refund.
            </Text>
          </div>
        </div>
      ),
    },
  ];

  const profileItems = [
    {
      key: "profile",
      icon: <UserOutlined />,
      label: "My profile",
    },
    {
      key: "settings",
      icon: <SettingOutlined />,
      label: "Settings",
    },
    {
      key: "help",
      icon: <QuestionCircleOutlined />,
      label: "Help & support",
    },
    {
      type: "divider" as const,
    },
    {
      key: "logout",
      icon: <LogoutOutlined />,
      label: "Logout",
      danger: true,
    },
  ];

  const handleProfileAction = (key: string) => {
    switch (key) {
      case "profile":
        navigate("/admin/settings");
        break;
      case "settings":
        navigate("/admin/settings");
        break;

        break;
      case "logout":
        // Replace with your authentication logout logic.
        localStorage.removeItem("accessToken");
        navigate("/login");
        break;
    }
  };

  return (
    <header
      style={{
        height: 72,
        background: "#ffffff",
        borderBottom: "1px solid #f0f0f0",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 28px",
        position: "sticky",
        top: 0,
        zIndex: 100,
        gap: 20,
        width: "100%",
        flexShrink: 0,
      }}
    >
      {/* Left section */}
      <Space size={16} style={{ minWidth: 0 }}>
        {onMenuClick && (
          <Button
            type="text"
            icon={<MenuOutlined style={{ fontSize: 18 }} />}
            onClick={onMenuClick}
          />
        )}

        <div style={{ minWidth: 0 }}>
          <Text
            strong
            style={{
              fontSize: 18,
              color: "#141414",
              display: "block",
            }}
          >
            {pageTitle}
          </Text>

          <Text type="secondary" style={{ fontSize: 12 }}>
            Marketplace / {pageTitle}
          </Text>
        </div>
      </Space>

      {/* Search */}
      <div
        style={{
          flex: 1,
          maxWidth: 420,
          margin: "0 auto",
          
        }}
      >
        <Input
          size="large"
          prefix={<SearchOutlined style={{ color: "#8c8c8c" }} />}
          placeholder="Search products, orders, sellers..."
          style={{
            borderRadius: 10,
            background: "#f8f9fb",
            border: "1px solid #f0f0f0",
          }}
        />
      </div>

      {/* Right section */}
      <Space size={18} align="center">
        <Tooltip title="Notifications">
          <Dropdown
            menu={{
              items: notificationItems,
            }}
            trigger={["click"]}
            placement="bottomRight"
          >
            <Badge count={3} size="small">
              <Button
                type="text"
                shape="circle"
                icon={<BellOutlined style={{ fontSize: 19 }} />}
                style={{
                  color: "#595959",
                  width: 40,
                  height: 40,
                }}
              />
            </Badge>
          </Dropdown>
        </Tooltip>


        {/* Admin Profile */}
        <Dropdown
          trigger={["click"]}
          placement="bottomRight"
          menu={{
            items: profileItems,
            onClick: ({ key }) => handleProfileAction(key),
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              cursor: "pointer",
              padding: "5px 8px",
              borderRadius: 10,
            }}
          >
            <Avatar
              size={38}
              style={{
                background: "#1d4ed8",
                fontWeight: 600,
              }}
            >
              A
            </Avatar>

            <div style={{ lineHeight: 1.4 }}>
              <Text strong style={{ display: "block", fontSize: 13 }}>
                Admin
              </Text>
              
            </div>

            <DownOutlined style={{ fontSize: 10, color: "#8c8c8c" }} />
          </div>
        </Dropdown>
      </Space>
    </header>
  );
}
