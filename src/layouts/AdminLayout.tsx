import type { ReactNode } from "react";
import { Layout } from "antd";
import Header from "../components/layout/Header";
import Sidebar from "../components/layout/SideBar";

const { Content } = Layout;

interface AdminLayoutProps {
  children: ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  return (
    <Layout style={{ height: "100vh", overflow: "hidden" }}>
      <Sidebar />

      <Layout style={{ minWidth: 0, height: "100vh" }}>
        <Header />
        <Content
          style={{
            flex: 1,
            minWidth: 0,
            minHeight: 0,
            overflowY: "auto",
            background: "#F8FAFC",
          }}
        >
          {children}
        </Content>
      </Layout>
    </Layout>
  );
}
