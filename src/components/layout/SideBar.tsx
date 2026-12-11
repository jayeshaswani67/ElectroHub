
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Layout,
  Menu,
  Badge,
  Typography,
  Tooltip,
} from "antd";

import type { MenuProps } from "antd";

import {
  LayoutDashboard,
  Store,
  Tags,
  Package,
  ShoppingCart,
  ShieldAlert,
  Wallet,
  PanelsTopLeft,
  Settings,
  ChevronLeft,
  ChevronRight,
  Zap,
} from "lucide-react";

import "./Sidebar.css";

const { Sider } = Layout;
const { Text } = Typography;

type MenuItem = Required<MenuProps>["items"][number];

const Sidebar = () => {
  const [collapsed, setCollapsed] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  const menuItems: MenuItem[] = [
    {
      key: "/admin/dashboard",
      icon: <LayoutDashboard size={20} />,
      label: "Dashboard",
    },
    {
      type: "divider",
    },
    {
      key: "marketplace",
      label: "MARKETPLACE",
      type: "group",
      children: [
        {
          key: "/admin/sellers",
          icon: <Store size={20} />,
          label: (
            <span className="sidebar-menu-label">
              Sellers
            </span>
          ),
        },
        {
          key: "/admin/categories",
          icon: <Tags size={20} />,
          label: "Categories",
        },
        {
          key: "/admin/products",
          icon: <Package size={20} />,
          label: (
            <span className="sidebar-menu-label">
              Products             
            </span>
          ),
        },
        {
          key: "/admin/orders",
          icon: <ShoppingCart size={20} />,
          label: "Orders",
        },
        
     
      ],
    },
    {
      type: "divider",
    },
    {
      key: "management",
      label: "MANAGEMENT",
      type: "group",
      children: [
        {
          key: "/admin/finance",
          icon: <Wallet size={20} />,
          label: "Finance & Payouts",
        },
        {
          key: "/admin/cms",
          icon: <PanelsTopLeft size={20} />,
          label: "Storefront CMS",
        },
        {
          key: "/admin/settings",
          icon: <Settings size={20} />,
          label: "Settings",
        },
      ],
    },
  ];

  const getSelectedKey = () => {
    const path = location.pathname;

    const matchingKeys = [
      "/admin/dashboard",
      "/admin/sellers",
      "/admin/categories",
      "/admin/products",
      "/admin/orders",
      "/admin/disputes",
      "/admin/finance",
      "/admin/cms",
      "/admin/settings",
    ];

    return (
      matchingKeys
        .filter((key) => path.startsWith(key))
        .sort((a, b) => b.length - a.length)[0] ||
      "/admin/dashboard"
    );
  };

  const handleMenuClick: MenuProps["onClick"] = ({ key }) => {
    if (key.startsWith("/admin/")) {
      navigate(key);
    }
  };

  return (
    <Sider
      width={240}
      collapsedWidth={80}
      collapsible
      collapsed={collapsed}
      onCollapse={setCollapsed}
      trigger={null}
      theme="dark"
      className="admin-sidebar"
    >
      {/* Brand */}
      <div className="sidebar-brand">
        <div className="sidebar-logo">
          <Zap size={23} fill="currentColor" />
        </div>

        {!collapsed && (
          <div className="sidebar-brand-info">
            <Text className="sidebar-brand-name">
              ElectroHub
            </Text>
            <Text className="sidebar-brand-subtitle">
              Marketplace Admin
            </Text>
          </div>
        )}
      </div>

      

      {/* Navigation */}
      <Menu
        mode="inline"
        theme="dark"
        selectedKeys={[getSelectedKey()]}
        items={menuItems}
        onClick={handleMenuClick}
        className="sidebar-menu"
      />

      {/* Bottom section */}
      <div className="sidebar-bottom">
        {!collapsed && (
          <div className="sidebar-help">
            <Text className="sidebar-help-title">
              Need help?
            </Text>
            <Text className="sidebar-help-description">
              Contact technical support.
            </Text>
          </div>
        )}

        <Tooltip
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          placement="right"
        >
          <button
            className="sidebar-collapse-button"
            onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <ChevronRight size={18} />
            ) : (
              <ChevronLeft size={18} />
            )}

            {!collapsed && <span>Collapse sidebar</span>}
          </button>
        </Tooltip>
      </div>
    </Sider>
  );
};

export default Sidebar;
