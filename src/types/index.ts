export type Role = 'customer' | 'designer' | 'production' | 'quality' | 'finance'
export type OrderStatus = 'created' | 'designing' | 'designed' | 'confirmed' | 'paid' | 'producing' | 'inspecting' | 'rework' | 'completed' | 'complained'
export type InspectionResult = 'pass' | 'rework' | 'pending'
export type ComplaintStatus = 'pending' | 'processing' | 'resolved' | 'rejected'

export interface User {
  id: string; name: string; phone: string; email: string; role: Role;
  rating: number; isAvailable: boolean; styleTags: string; createdAt: string;
}
export interface Requirement {
  id: string; customerId: string; floorPlanUrl: string; stylePreference: string;
  budgetMin: number; budgetMax: number; description: string; status: string; createdAt: string;
}
export interface Order {
  id: string; customerId: string; designerId: string; requirementId: string;
  status: OrderStatus; totalQuote: number; designFileUrl: string;
  productionLine: string; scheduledDate: string; progress: number;
  createdAt: string; updatedAt: string;
  customer?: User; designer?: User; materials?: MaterialItem[];
}
export interface MaterialItem {
  id: string; orderId: string; name: string; specification: string;
  quantity: number; unit: string; unitPrice: number; totalPrice: number;
}
export interface Inspection {
  id: string; orderId: string; inspectorId: string; result: InspectionResult;
  photos: string[]; measurements: string[]; deviations: string[];
  remark: string; createdAt: string;
}
export interface Complaint {
  id: string; orderId: string; customerId: string; description: string;
  photos: string[]; responsibility: string; compensationAmount: number;
  status: ComplaintStatus; createdAt: string;
}
export interface Notification {
  id: string; userId: string; type: string; title: string; content: string;
  isRead: boolean; relatedOrderId: string; createdAt: string;
}
export interface Payment {
  id: string; orderId: string; amount: number; method: string;
  status: string; createdAt: string;
}
export interface ProductionLine {
  id: string; name: string; status: 'idle' | 'running' | 'maintenance';
  capacity: number; currentLoad: number;
}
export interface DesignerPerformance {
  id: string; designerId: string; month: string; orderCount: number;
  totalValue: number; complaintRate: number; avgRating: number;
}
export interface DesignerMatch {
  designer: User; matchScore: number; rating: number; isAvailable: boolean;
}

export const STATUS_LABELS: Record<OrderStatus, string> = {
  created: '已创建', designing: '设计中', designed: '方案完成',
  confirmed: '已确认', paid: '已付款', producing: '生产中',
  inspecting: '质检中', rework: '返工中', completed: '已完成', complained: '已投诉',
}

export const ROLE_LABELS: Record<Role, string> = {
  customer: '客户', designer: '设计师', production: '生产管理',
  quality: '质检员', finance: '财务',
}

export const COMPLAINT_STATUS_LABELS: Record<ComplaintStatus, string> = {
  pending: '待处理', processing: '处理中', resolved: '已解决', rejected: '已驳回',
}
