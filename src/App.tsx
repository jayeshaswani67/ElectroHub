import { Typography } from 'antd'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import Dashboard from './pages/dashboard'
import Sellers from './pages/sellers'
import AdminLayout from './layouts/AdminLayout'
import Categories from './pages/categories'
import Products from './pages/products'
import Orders from './pages/orders'
import Finance from './pages/finance'
import Login from './pages/login'
import CMS from './pages/CMS'
import Settings from './pages/settings'

const ComingSoon = ({ title }: { title: string }) => (
  <main style={{ padding: 32 }}>
    <Typography.Title level={2}>{title}</Typography.Title>
    <Typography.Paragraph>This page is under development.</Typography.Paragraph>
  </main>
)

function AppRoutes() {
  const { pathname } = useLocation()

  if (pathname === '/login') {
    return <Login />
  }

  return (
    <AdminLayout>
      <Routes>
        <Route path="/admin/dashboard" element={<Dashboard />} />
        <Route path="/admin/sellers" element={<Sellers />} />
        <Route path="/admin/categories" element={<Categories />} />
        <Route path="/admin/products" element={<Products />} />
        <Route path="/admin/orders" element={<Orders />} />
        <Route path="/admin/finance" element={<Finance />} />
        <Route path="/admin/cms" element={<CMS />} />
        <Route path="/admin/settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
      </Routes>
    </AdminLayout>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  )
}

export default App
