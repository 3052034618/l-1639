import { useState, useEffect } from 'react'
import { useAuthStore } from '@/stores/authStore'
import { useNotificationStore } from '@/stores/notificationStore'
import { orders, finance } from '@/lib/api'
import type { Order, MaterialItem, DesignerPerformance } from '@/types'
import StatusBadge from '@/components/StatusBadge'
import { FileText, Upload, CheckCircle, BarChart3, MessageSquare, Filter, Plus, DollarSign } from 'lucide-react'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

const TABS = ['待接订单', '方案设计', '订单管理', '绩效看板', '消息中心']

export default function DesignerDashboard() {
  const [activeTab, setActiveTab] = useState(0)
  return (
    <div>
      <div className="flex items-center gap-1 border-b border-ivory-dark/50 mb-6">
        {TABS.map((tab, i) => (
          <button key={tab} onClick={() => setActiveTab(i)}
            className={`px-4 py-3 text-sm transition-all ${activeTab === i ? 'tab-active' : 'tab-inactive'}`}>{tab}</button>
        ))}
      </div>
      {activeTab === 0 && <PendingOrdersTab />}
      {activeTab === 1 && <DesignTab />}
      {activeTab === 2 && <OrderManageTab />}
      {activeTab === 3 && <PerformanceTab />}
      {activeTab === 4 && <DesignerMessageTab />}
    </div>
  )
}

function PendingOrdersTab() {
  const [pendingOrders, setPendingOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    setLoading(true)
    orders.list('status=created').then(setPendingOrders).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const handleAccept = async (id: string) => {
    try {
      await orders.accept(id)
      setPendingOrders(prev => prev.filter(o => o.id !== id))
    } catch {}
  }

  return (
    <div>
      {loading ? <p className="text-charcoal-lighter text-sm">加载中...</p> : pendingOrders.length === 0 ? (
        <div className="card text-center text-charcoal-lighter py-12">暂无待接订单</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {pendingOrders.map(order => (
            <div key={order.id} className="card">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-charcoal">订单 #{order.id.slice(0, 8)}</span>
                <StatusBadge status={order.status} />
              </div>
              <div className="text-sm text-charcoal-lighter space-y-1 mb-4">
                <p>客户: {order.customer?.name || '-'}</p>
                <p>预算: ¥{(order.totalQuote || 0).toLocaleString()}</p>
              </div>
              <button onClick={() => handleAccept(order.id)} className="btn-emerald text-sm w-full">接单</button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function DesignTab() {
  const [orderId, setOrderId] = useState('')
  const [quote, setQuote] = useState('')
  const [materials, setMaterials] = useState<Partial<MaterialItem>[]>([
    { name: '', specification: '', quantity: 1, unit: '件', unitPrice: 0 }
  ])
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const addMaterial = () => setMaterials(prev => [...prev, { name: '', specification: '', quantity: 1, unit: '件', unitPrice: 0 }])

  const updateMaterial = (idx: number, field: string, val: any) => {
    setMaterials(prev => prev.map((m, i) => i === idx ? { ...m, [field]: val } : m))
  }

  const removeMaterial = (idx: number) => setMaterials(prev => prev.filter((_, i) => i !== idx))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      await orders.submitDesign(orderId, {
        designFileUrl: '/uploads/design.pdf',
        totalQuote: Number(quote),
        materials,
      })
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } catch {} finally { setLoading(false) }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl space-y-6">
      <div className="card">
        <h3 className="font-display text-lg text-charcoal mb-4">上传设计方案</h3>
        <input value={orderId} onChange={e => setOrderId(e.target.value)} className="input-field mb-4" placeholder="订单ID" required />
        <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-ivory-dark rounded-xl cursor-pointer hover:border-gold transition-colors bg-ivory-dark/20">
          <Upload size={28} className="text-charcoal-lighter mb-2" />
          <span className="text-sm text-charcoal-lighter">上传设计文件</span>
          <input type="file" className="hidden" accept=".pdf,.dwg,.skp" />
        </label>
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display text-lg text-charcoal">BOM清单</h3>
          <button type="button" onClick={addMaterial} className="btn-gold text-xs"><Plus size={14} className="inline mr-1" />添加材料</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-charcoal-lighter text-xs border-b border-ivory-dark/50">
              <th className="pb-2 text-left">名称</th><th className="pb-2 text-left">规格</th>
              <th className="pb-2 text-right">数量</th><th className="pb-2 text-left">单位</th>
              <th className="pb-2 text-right">单价</th><th className="pb-2 text-right">小计</th><th className="pb-2"></th>
            </tr></thead>
            <tbody>
              {materials.map((m, i) => (
                <tr key={i} className="border-b border-ivory-dark/20">
                  <td className="py-2"><input value={m.name || ''} onChange={e => updateMaterial(i, 'name', e.target.value)} className="input-field text-xs py-1" /></td>
                  <td className="py-2"><input value={m.specification || ''} onChange={e => updateMaterial(i, 'specification', e.target.value)} className="input-field text-xs py-1" /></td>
                  <td className="py-2"><input type="number" value={m.quantity || 1} onChange={e => updateMaterial(i, 'quantity', Number(e.target.value))} className="input-field text-xs py-1 w-16 text-right" /></td>
                  <td className="py-2"><input value={m.unit || '件'} onChange={e => updateMaterial(i, 'unit', e.target.value)} className="input-field text-xs py-1 w-12" /></td>
                  <td className="py-2"><input type="number" value={m.unitPrice || 0} onChange={e => updateMaterial(i, 'unitPrice', Number(e.target.value))} className="input-field text-xs py-1 w-20 text-right" /></td>
                  <td className="py-2 text-right text-gold font-semibold">¥{((m.quantity || 1) * (m.unitPrice || 0)).toLocaleString()}</td>
                  <td className="py-2"><button type="button" onClick={() => removeMaterial(i)} className="text-danger text-xs">删除</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-4 flex items-center gap-4">
          <label className="text-sm text-charcoal-lighter">总报价:</label>
          <div className="relative flex-1 max-w-xs">
            <DollarSign size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-charcoal-lighter" />
            <input type="number" value={quote} onChange={e => setQuote(e.target.value)} className="input-field pl-8" placeholder="0" required />
          </div>
        </div>
      </div>

      {success && <p className="text-emerald text-sm font-medium">设计方案已提交！</p>}
      <button type="submit" disabled={loading} className="btn-gold"><CheckCircle size={16} className="inline mr-1" />{loading ? '提交中...' : '提交方案'}</button>
    </form>
  )
}

function OrderManageTab() {
  const [orderList, setOrderList] = useState<Order[]>([])
  const [statusFilter, setStatusFilter] = useState('all')

  useEffect(() => { orders.list().then(setOrderList).catch(() => {}) }, [])

  const filtered = statusFilter === 'all' ? orderList : orderList.filter(o => o.status === statusFilter)

  return (
    <div>
      <div className="flex items-center gap-2 mb-4">
        <Filter size={14} className="text-charcoal-lighter" />
        {['all', 'designing', 'designed', 'confirmed', 'paid', 'producing', 'completed'].map(s => (
          <button key={s} onClick={() => setStatusFilter(s)}
            className={`text-xs px-3 py-1 rounded-full ${statusFilter === s ? 'bg-gold text-charcoal' : 'bg-ivory-dark/50 text-charcoal-lighter'}`}>
            {s === 'all' ? '全部' : s === 'designing' ? '设计中' : s === 'designed' ? '方案完成' : s === 'confirmed' ? '已确认' : s === 'paid' ? '已付款' : s === 'producing' ? '生产中' : '已完成'}
          </button>
        ))}
      </div>
      {filtered.length === 0 ? <div className="card text-center text-charcoal-lighter py-12">暂无订单</div> : (
        <div className="space-y-3">
          {filtered.map(o => (
            <a key={o.id} href={`/designer/order/${o.id}`} className="card flex items-center justify-between hover:shadow-lg transition-shadow block">
              <div className="flex items-center gap-4">
                <FileText size={20} className="text-gold" />
                <div>
                  <p className="text-sm font-medium text-charcoal">订单 #{o.id.slice(0, 8)}</p>
                  <p className="text-xs text-charcoal-lighter">{o.customer?.name || '-'} · {new Date(o.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-gold font-semibold text-sm">¥{o.totalQuote?.toLocaleString() || '-'}</span>
                <StatusBadge status={o.status} />
              </div>
            </a>
          ))}
        </div>
      )}
    </div>
  )
}

function PerformanceTab() {
  const [perf, setPerf] = useState<DesignerPerformance[]>([])
  const { user } = useAuthStore()

  useEffect(() => {
    finance.designerPerformance().then(setPerf).catch(() => {})
  }, [])

  const myPerf = perf.find(p => p.designerId === user?.id)
  const kpis = [
    { label: '订单数', value: myPerf?.orderCount || 0, icon: FileText, color: 'text-blue-500' },
    { label: '总金额', value: `¥${(myPerf?.totalValue || 0).toLocaleString()}`, icon: DollarSign, color: 'text-gold' },
    { label: '评分', value: myPerf?.avgRating?.toFixed(1) || '-', icon: BarChart3, color: 'text-emerald' },
    { label: '投诉率', value: `${((myPerf?.complaintRate || 0) * 100).toFixed(1)}%`, icon: MessageSquare, color: 'text-danger' },
  ]

  return (
    <div>
      <div className="grid grid-cols-4 gap-4 mb-6">
        {kpis.map(k => (
          <div key={k.label} className="card flex items-center gap-3">
            <k.icon size={24} className={k.color} />
            <div>
              <p className="text-xs text-charcoal-lighter">{k.label}</p>
              <p className="text-xl font-display font-bold text-charcoal">{k.value}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-6">
        <div className="card">
          <h3 className="font-display text-base text-charcoal mb-4">月度订单趋势</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={perf}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E0DB" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Line type="monotone" dataKey="orderCount" stroke="#D4A574" strokeWidth={2} dot={{ fill: '#D4A574' }} name="订单数" />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <h3 className="font-display text-base text-charcoal mb-4">月度营收趋势</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={perf}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E0DB" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="totalValue" fill="#2D6A4F" radius={[4, 4, 0, 0]} name="营收" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}

function DesignerMessageTab() {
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
