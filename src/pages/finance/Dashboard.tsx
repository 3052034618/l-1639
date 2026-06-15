import { useState, useEffect } from 'react'
import { useNotificationStore } from '@/stores/notificationStore'
import { finance, complaints } from '@/lib/api'
import type { DesignerPerformance, Complaint } from '@/types'
import { DollarSign, TrendingUp, AlertTriangle, MessageSquare, Filter, ArrowUp, ArrowDown, Download, CheckCircle, XCircle } from 'lucide-react'
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'

const TABS = ['营收概览', '绩效报表', '赔偿审批', '消息中心']
const PIE_COLORS = ['#2D6A4F', '#D4A574', '#E74C3C', '#3A3A4E']

export default function FinanceDashboard() {
  const [activeTab, setActiveTab] = useState(0)
  return (
    <div>
      <div className="flex items-center gap-1 border-b border-ivory-dark/50 mb-6">
        {TABS.map((tab, i) => (
          <button key={tab} onClick={() => setActiveTab(i)}
            className={`px-4 py-3 text-sm transition-all ${activeTab === i ? 'tab-active' : 'tab-inactive'}`}>{tab}</button>
        ))}
      </div>
      {activeTab === 0 && <RevenueTab />}
      {activeTab === 1 && <PerformanceReportTab />}
      {activeTab === 2 && <CompensationTab />}
      {activeTab === 3 && <FinanceMessageTab />}
    </div>
  )
}

function RevenueTab() {
  const [overview, setOverview] = useState<{
    totalRevenue: number; totalOrders: number; pendingPayments: number; complaintCount: number;
    revenueTrend: { month: string; revenue: number }[]; paymentStatus: { status: string; count: number }[]
  } | null>(null)

  useEffect(() => {
    finance.overview().then(setOverview).catch(() => {})
  }, [])

  if (!overview) return <p className="text-charcoal-lighter text-sm">加载中...</p>

  const kpis = [
    { label: '总营收', value: `¥${overview.totalRevenue.toLocaleString()}`, icon: DollarSign, color: 'text-gold', bg: 'bg-gold/10' },
    { label: '总订单', value: overview.totalOrders, icon: TrendingUp, color: 'text-emerald', bg: 'bg-emerald/10' },
    { label: '待收款', value: `¥${overview.pendingPayments.toLocaleString()}`, icon: AlertTriangle, color: 'text-warning', bg: 'bg-warning/10' },
    { label: '投诉数', value: overview.complaintCount, icon: AlertTriangle, color: 'text-danger', bg: 'bg-danger/10' },
  ]

  return (
    <div>
      <div className="grid grid-cols-4 gap-4 mb-6">
        {kpis.map(k => (
          <div key={k.label} className="card flex items-center gap-4">
            <div className={`w-12 h-12 rounded-xl ${k.bg} flex items-center justify-center`}>
              <k.icon size={24} className={k.color} />
            </div>
            <div>
              <p className="text-xs text-charcoal-lighter">{k.label}</p>
              <p className="text-2xl font-display font-bold text-charcoal">{k.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="card col-span-2">
          <h3 className="font-display text-base text-charcoal mb-4">营收趋势</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={overview.revenueTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E0DB" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v: number) => [`¥${v.toLocaleString()}`, '营收']} />
              <Line type="monotone" dataKey="revenue" stroke="#D4A574" strokeWidth={2} dot={{ fill: '#D4A574', r: 4 }} name="营收" />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <h3 className="font-display text-base text-charcoal mb-4">付款状态</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={overview.paymentStatus} dataKey="count" nameKey="status" cx="50%" cy="50%" outerRadius={80}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                {overview.paymentStatus.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}

function PerformanceReportTab() {
  const [perf, setPerf] = useState<DesignerPerformance[]>([])
  const [month, setMonth] = useState('')

  useEffect(() => { finance.designerPerformance(month).then(setPerf).catch(() => {}) }, [month])

  const sorted = [...perf].sort((a, b) => b.totalValue - a.totalValue)

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <label className="text-sm text-charcoal-lighter">月份:</label>
          <input type="month" value={month} onChange={e => setMonth(e.target.value)} className="input-field w-40 text-sm" />
        </div>
        <button className="btn-outline text-sm flex items-center gap-2"><Download size={14} />导出报表</button>
      </div>

      <div className="card mb-6">
        <h3 className="font-display text-base text-charcoal mb-4">设计师排名</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-charcoal-lighter text-xs border-b border-ivory-dark/50">
              <th className="pb-2 text-left">排名</th><th className="pb-2 text-left">设计师ID</th>
              <th className="pb-2 text-right">订单数</th><th className="pb-2 text-right">总金额</th>
              <th className="pb-2 text-right">评分</th><th className="pb-2 text-right">投诉率</th>
            </tr></thead>
            <tbody>
              {sorted.map((p, i) => (
                <tr key={p.id} className="border-b border-ivory-dark/20 hover:bg-ivory-dark/10">
                  <td className="py-3">
                    <span className={`font-bold ${i < 3 ? 'text-gold' : 'text-charcoal'}`}>#{i + 1}</span>
                    {i === 0 && <ArrowUp size={12} className="inline ml-1 text-emerald" />}
                  </td>
                  <td className="py-3 font-medium text-charcoal">{p.designerId.slice(0, 8)}</td>
                  <td className="py-3 text-right">{p.orderCount}</td>
                  <td className="py-3 text-right text-gold font-semibold">¥{p.totalValue.toLocaleString()}</td>
                  <td className="py-3 text-right">{p.avgRating.toFixed(1)}</td>
                  <td className="py-3 text-right">
                    <span className={p.complaintRate > 0.1 ? 'text-danger' : 'text-emerald'}>
                      {(p.complaintRate * 100).toFixed(1)}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <h3 className="font-display text-base text-charcoal mb-4">月度对比</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={sorted}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E0DB" />
            <XAxis dataKey="designerId" tick={{ fontSize: 10 }} tickFormatter={(v: string) => v.slice(0, 6)} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip />
            <Bar dataKey="totalValue" fill="#D4A574" name="营收" radius={[4, 4, 0, 0]} />
            <Bar dataKey="orderCount" fill="#2D6A4F" name="订单数" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

function CompensationTab() {
  const [complaintList, setComplaintList] = useState<Complaint[]>([])

  useEffect(() => { complaints.list('status=pending').then(setComplaintList).catch(() => {}) }, [])

  const handleAction = async (id: string, status: 'resolved' | 'rejected', amount: number, responsibility: string) => {
    try {
      await complaints.process(id, { status, compensationAmount: amount, responsibility })
      setComplaintList(prev => prev.filter(c => c.id !== id))
    } catch {}
  }

  return (
    <div>
      {complaintList.length === 0 ? <div className="card text-center text-charcoal-lighter py-12">暂无待审批赔偿</div> : (
        <div className="space-y-4">
          {complaintList.map(c => (
            <div key={c.id} className="card">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <AlertTriangle size={20} className="text-danger" />
                  <div>
                    <p className="text-sm font-medium text-charcoal">投诉 #{c.id.slice(0, 8)}</p>
                    <p className="text-xs text-charcoal-lighter">订单 #{c.orderId.slice(0, 8)} · 客户 #{c.customerId.slice(0, 8)}</p>
                  </div>
                </div>
                <span className="badge-designing">待审批</span>
              </div>
              <p className="text-sm text-charcoal-lighter mb-3">{c.description}</p>
              {c.photos.length > 0 && <p className="text-xs text-charcoal-lighter mb-3">{c.photos.length} 张证据照片</p>}
              <div className="flex items-center justify-between">
                <span className="text-sm text-gold font-semibold">赔偿金额: ¥{c.compensationAmount.toLocaleString()}</span>
                <div className="flex items-center gap-2">
                  <button onClick={() => handleAction(c.id, 'resolved', c.compensationAmount, 'designer')}
                    className="btn-emerald text-sm flex items-center gap-1"><CheckCircle size={14} />批准</button>
                  <button onClick={() => handleAction(c.id, 'rejected', 0, '')}
                    className="btn-danger text-sm flex items-center gap-1"><XCircle size={14} />驳回</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function FinanceMessageTab() {
  const { notifications, unreadCount, markAsRead } = useNotificationStore()
  const [filter, setFilter] = useState('all')
  const filtered = filter === 'all' ? notifications : notifications.filter(n => n.type === filter)

  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <Filter size={16} className="text-charcoal-lighter" />
        {['all', 'order', 'system'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`text-xs px-3 py-1 rounded-full ${filter === f ? 'bg-gold text-charcoal' : 'bg-ivory-dark/50 text-charcoal-lighter'}`}>
            {f === 'all' ? '全部' : f === 'order' ? '订单' : '系统'}
          </button>
        ))}
        <span className="text-xs text-charcoal-lighter ml-auto">{unreadCount} 条未读</span>
      </div>
      {filtered.length === 0 ? <div className="card text-center text-charcoal-lighter py-12">暂无消息</div> : (
        <div className="space-y-2">
          {filtered.map(n => (
            <div key={n.id} onClick={() => markAsRead(n.id)} className={`card cursor-pointer hover:shadow-lg ${!n.isRead ? 'border-l-4 border-l-gold' : ''}`}>
              <div className="flex items-start gap-3">
                <MessageSquare size={16} className="text-charcoal-lighter mt-0.5 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className={`text-sm ${!n.isRead ? 'font-semibold text-charcoal' : 'text-charcoal-lighter'}`}>{n.title}</p>
                  <p className="text-xs text-charcoal-lighter mt-0.5">{n.content}</p>
                  <p className="text-[10px] text-charcoal-lighter/60 mt-1">{new Date(n.createdAt).toLocaleString()}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
