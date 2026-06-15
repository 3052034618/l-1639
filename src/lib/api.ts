import type { User, Requirement, Order, Inspection, Complaint, Notification, Payment, ProductionLine, DesignerPerformance, DesignerMatch } from '@/types'

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const token = localStorage.getItem('token')
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options?.headers,
    },
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: '请求失败' }))
    throw new Error(err.message || `HTTP ${res.status}`)
  }
  return res.json()
}

export const auth = {
  login: (data: { phone: string; password: string }) =>
    request<{ token: string; user: User }>('/api/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  register: (data: { name: string; phone: string; email: string; password: string; role: string }) =>
    request<{ token: string; user: User }>('/api/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  me: () => request<User>('/api/auth/me'),
}

export const requirements = {
  create: (data: FormData) =>
    fetch('/api/requirements', {
      method: 'POST',
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      body: data,
    }).then(res => { if (!res.ok) throw new Error('创建失败'); return res.json() }),
  list: (params?: string) =>
    request<Requirement[]>(`/api/requirements${params ? `?${params}` : ''}`),
  getById: (id: string) =>
    request<Requirement>(`/api/requirements/${id}`),
}

export const orders = {
  list: (params?: string) =>
    request<Order[]>(`/api/orders${params ? `?${params}` : ''}`),
  getById: (id: string) =>
    request<Order>(`/api/orders/${id}`),
  accept: (id: string) =>
    request<Order>(`/api/orders/${id}/accept`, { method: 'POST' }),
  submitDesign: (id: string, data: { designFileUrl: string; totalQuote: number; materials: Partial<import('@/types').MaterialItem>[] }) =>
    request<Order>(`/api/orders/${id}/design`, { method: 'POST', body: JSON.stringify(data) }),
  confirm: (id: string) =>
    request<Order>(`/api/orders/${id}/confirm`, { method: 'POST' }),
  pay: (id: string, data: { method: string }) =>
    request<Payment>(`/api/orders/${id}/pay`, { method: 'POST', body: JSON.stringify(data) }),
  updateProgress: (id: string, data: { progress: number; anomaly?: string }) =>
    request<Order>(`/api/orders/${id}/progress`, { method: 'POST', body: JSON.stringify(data) }),
  assignProduction: (id: string, data: { productionLine: string; scheduledDate: string }) =>
    request<Order>(`/api/orders/${id}/production`, { method: 'POST', body: JSON.stringify(data) }),
  matchDesigners: (requirementId: string) =>
    request<DesignerMatch[]>(`/api/orders/match-designers?requirementId=${requirementId}`),
  lockDesigner: (orderId: string, designerId: string) =>
    request<Order>(`/api/orders/${orderId}/lock-designer`, { method: 'POST', body: JSON.stringify({ designerId }) }),
}

export const inspections = {
  list: (params?: string) =>
    request<Inspection[]>(`/api/inspections${params ? `?${params}` : ''}`),
  getById: (id: string) =>
    request<Inspection>(`/api/inspections/${id}`),
  create: (data: { orderId: string; result: string; photos: string[]; measurements: string[]; deviations: string[]; remark: string }) =>
    request<Inspection>('/api/inspections', { method: 'POST', body: JSON.stringify(data) }),
  pending: () =>
    request<Inspection[]>('/api/inspections?result=pending'),
}

export const complaints = {
  list: (params?: string) =>
    request<Complaint[]>(`/api/complaints${params ? `?${params}` : ''}`),
  create: (data: { orderId: string; description: string; photos: string[] }) =>
    request<Complaint>('/api/complaints', { method: 'POST', body: JSON.stringify(data) }),
  process: (id: string, data: { responsibility: string; compensationAmount: number; status: string }) =>
    request<Complaint>(`/api/complaints/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
}

export const productionLines = {
  list: () =>
    request<ProductionLine[]>('/api/production-lines'),
  getById: (id: string) =>
    request<ProductionLine>(`/api/production-lines/${id}`),
}

export const finance = {
  overview: () =>
    request<{ totalRevenue: number; totalOrders: number; pendingPayments: number; complaintCount: number; revenueTrend: { month: string; revenue: number }[]; paymentStatus: { status: string; count: number }[] }>('/api/finance/overview'),
  designerPerformance: (month?: string) =>
    request<DesignerPerformance[]>(`/api/finance/designer-performance${month ? `?month=${month}` : ''}`),
}

export const notifications = {
  list: () =>
    request<Notification[]>('/api/notifications'),
  markRead: (id: string) =>
    request<Notification>(`/api/notifications/${id}/read`, { method: 'POST' }),
  markAllRead: () =>
    request<void>('/api/notifications/read-all', { method: 'POST' }),
}
