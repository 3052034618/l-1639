import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { useEffect } from 'react'
import { useAuthStore } from '@/stores/authStore'
import Layout from '@/components/Layout'
import Login from '@/pages/Login'
import CustomerDashboard from '@/pages/customer/Dashboard'
import DesignerDashboard from '@/pages/designer/Dashboard'
import ProductionDashboard from '@/pages/production/Dashboard'
import QualityDashboard from '@/pages/quality/Dashboard'
import FinanceDashboard from '@/pages/finance/Dashboard'
import OrderDetail from '@/pages/OrderDetail'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore()
  if (!isAuthenticated) return <Navigate to="/login" replace />
  return <>{children}</>
}

const ROLE_HOME: Record<string, string> = {
  customer: '/customer',
  designer: '/designer',
  production: '/production',
  quality: '/quality',
  finance: '/finance',
}

function HomeRedirect() {
  const { user } = useAuthStore()
  const target = user ? ROLE_HOME[user.role] || '/customer' : '/login'
  return <Navigate to={target} replace />
}

export default function App() {
  const { loadFromStorage } = useAuthStore()

  useEffect(() => {
    loadFromStorage()
  }, [loadFromStorage])

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route index element={<HomeRedirect />} />
          <Route path="customer" element={<CustomerDashboard />} />
          <Route path="customer/order/:id" element={<OrderDetail />} />
          <Route path="designer" element={<DesignerDashboard />} />
          <Route path="designer/order/:id" element={<OrderDetail />} />
          <Route path="production" element={<ProductionDashboard />} />
          <Route path="production/order/:id" element={<OrderDetail />} />
          <Route path="quality" element={<QualityDashboard />} />
          <Route path="quality/inspect/:id" element={<OrderDetail />} />
          <Route path="finance" element={<FinanceDashboard />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  )
}
