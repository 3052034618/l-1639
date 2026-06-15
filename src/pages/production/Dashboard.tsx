import { useState, useEffect } from 'react'
import { useNotificationStore } from '@/stores/notificationStore'
import { orders, productionLines } from '@/lib/api'
import type { Order, ProductionLine } from '@/types'
import StatusBadge from '@/components/StatusBadge'
import { Calendar, Monitor, ClipboardCheck, MessageSquare, Filter, AlertTriangle, ArrowRight } from 'lucide-react'

const TABS = ['排产管理', '产线监控', '进度更新', '消息中心']

export default function ProductionDashboard() {
  const [activeTab, setActiveTab] = useState(0)
  return (
    <div>
      <div className="flex items-center gap-1 border-b border-ivory-dark/50 mb-6">
        {TABS.map((tab, i) => (
          <button key={tab} onClick={() => setActiveTab(i)}
            className={`px-4 py-3 text-sm transition-all ${activeTab === i ? 'tab-active' : 'tab-inactive'}`}>{tab}</button>
        ))}
      </div>
      {activeTab === 0 && <SchedulingTab />}
      {activeTab === 1 && <LineMonitorTab />}
      {activeTab === 2 && <ProgressTab />}
      {activeTab === 3 && <ProdMessageTab />}
    </div>
  )
}

function SchedulingTab() {
  const [lines, setLines] = useState<ProductionLine[]>([])
  const [pendingOrders, setPendingOrders] = useState<Order[]>([])
  const [assignments, setAssignments] = useState<Record<string, { line: string; date: string }>>({})

  useEffect(() => {
    productionLines.list().then(setLines).catch(() => {})
    orders.list('status=paid').then(setPendingOrders).catch(() => {})
  }, [])

  const handleAssign = async (orderId: string) => {
    const a = assignments[orderId]
    if (!a?.line || !a?.date) return
    try {
      await orders.assignProduction(orderId, { productionLine: a.line, scheduledDate: a.date })
      setPendingOrders(prev => prev.filter(o => o.id !== orderId))
    } catch {}
  }

  return (
    <div>
      <h3 className="font-display text-lg text-charcoal mb-4">待排产订单</h3>
      <div className="space-y-4">
        {pendingOrders.map(order => (
          <div key={order.id} className="card">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <Calendar size={20} className="text-gold" />
                <div>
                  <p className="text-sm font-medium text-charcoal">订单 #{order.id.slice(0, 8)}</p>
                  <p className="text-xs text-charcoal-lighter">客户: {order.customer?.name || '-'} · 报价: ¥{order.totalQuote?.toLocaleString()}</p>
                </div>
              </div>
              <StatusBadge status={order.status} />
            </div>
            <div className="flex items-end gap-4">
              <div className="flex-1">
                <label className="text-xs text-charcoal-lighter mb-1 block">产线</label>
                <select value={assignments[order.id]?.line || ''} onChange={e => setAssignments(prev => ({ ...prev, [order.id]: { ...prev[order.id], line: e.target.value, date: prev[order.id]?.date || '' } }))}
                  className="input-field">
                  <option value="">选择产线</option>
                  {lines.filter(l => l.status !== 'maintenance').map(l => (
                    <option key={l.id} value={l.id}>{l.name} (负载 {l.currentLoad}/{l.capacity})</option>
                  ))}
                </select>
              </div>
              <div className="flex-1">
                <label className="text-xs text-charcoal-lighter mb-1 block">排产日期</label>
                <input type="date" value={assignments[order.id]?.date || ''} onChange={e => setAssignments(prev => ({ ...prev, [order.id]: { ...prev[order.id], date: e.target.value, line: prev[order.id]?.line || '' } }))}
                  className="input-field" />
              </div>
              <button onClick={() => handleAssign(order.id)} className="btn-gold text-sm shrink-0">
                <ArrowRight size={14} className="inline mr-1" />排产
              </button>
            </div>
          </div>
        ))}
        {pendingOrders.length === 0 && <div className="card text-center text-charcoal-lighter py-12">暂无待排产订单</div>}
      </div>

      <h3 className="font-display text-lg text-charcoal mt-8 mb-4">产线产能概览</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {lines.map(line => (
          <div key={line.id} className="card">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-medium text-charcoal">{line.name}</h4>
              <span className={`badge ${line.status === 'running' ? 'badge-producing' : line.status === 'idle' ? 'badge-designed' : 'badge-rework'}`}>
                {line.status === 'running' ? '运行中' : line.status === 'idle' ? '空闲' : '维护中'}
              </span>
            </div>
            <div className="progress-bar mb-2">
              <div className="progress-fill" style={{ width: `${(line.currentLoad / line.capacity) * 100}%` }} />
            </div>
            <p className="text-xs text-charcoal-lighter">负载: {line.currentLoad}/{line.capacity}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

function LineMonitorTab() {
  const [lines, setLines] = useState<ProductionLine[]>([])

  useEffect(() => { productionLines.list().then(setLines).catch(() => {}) }, [])

  const statusColor = (s: string) => s === 'running' ? 'bg-emerald' : s === 'idle' ? 'bg-gold' : 'bg-danger'

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {lines.map(line => (
          <div key={line.id} className="card">
            <div className="flex items-center gap-3 mb-4">
              <Monitor size={24} className="text-gold" />
              <div className="flex-1">
                <h4 className="text-sm font-medium text-charcoal">{line.name}</h4>
                <div className="flex items-center gap-1.5 mt-1">
                  <span className={`w-2 h-2 rounded-full ${statusColor(line.status)} animate-pulse`} />
                  <span className="text-xs text-charcoal-lighter">
                    {line.status === 'running' ? '运行中' : line.status === 'idle' ? '空闲' : '维护中'}
                  </span>
                </div>
              </div>
            </div>
            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-charcoal-lighter">产能利用率</span>
                  <span className="text-gold font-semibold">{Math.round((line.currentLoad / line.capacity) * 100)}%</span>
                </div>
                <div className="progress-bar"><div className="progress-fill" style={{ width: `${(line.currentLoad / line.capacity) * 100}%` }} /></div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-center">
                <div className="bg-ivory-dark/30 rounded-lg p-2">
                  <p className="text-lg font-display font-bold text-charcoal">{line.currentLoad}</p>
                  <p className="text-[10px] text-charcoal-lighter">当前负载</p>
                </div>
                <div className="bg-ivory-dark/30 rounded-lg p-2">
                  <p className="text-lg font-display font-bold text-charcoal">{line.capacity}</p>
                  <p className="text-[10px] text-charcoal-lighter">最大产能</p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      {lines.length === 0 && <div className="card text-center text-charcoal-lighter py-12">暂无产线数据</div>}
    </div>
  )
}

function ProgressTab() {
  const [producingOrders, setProducingOrders] = useState<Order[]>([])
  const [progressVal, setProgressVal] = useState<Record<string, number>>({})
  const [anomaly, setAnomaly] = useState<Record<string, string>>({})

  useEffect(() => { orders.list('status=producing').then(setProducingOrders).catch(() => {}) }, [])

  const handleUpdate = async (orderId: string) => {
    try {
      await orders.updateProgress(orderId, {
        progress: progressVal[orderId] ?? 0,
        anomaly: anomaly[orderId] || undefined,
      })
      setProducingOrders(prev => prev.map(o => o.id === orderId ? { ...o, progress: progressVal[orderId] ?? 0 } : o))
    } catch {}
  }

  return (
    <div>
      {producingOrders.length === 0 ? <div className="card text-center text-charcoal-lighter py-12">暂无生产中订单</div> : (
        <div className="space-y-4">
          {producingOrders.map(order => (
            <div key={order.id} className="card">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <ClipboardCheck size={20} className="text-gold" />
                  <div>
                    <p className="text-sm font-medium text-charcoal">订单 #{order.id.slice(0, 8)}</p>
                    <p className="text-xs text-charcoal-lighter">产线: {order.productionLine || '-'} · 计划日期: {order.scheduledDate || '-'}</p>
                  </div>
                </div>
                <StatusBadge status={order.status} />
              </div>
              <div className="mb-3">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-charcoal-lighter">当前进度</span>
                  <span className="text-gold font-semibold">{order.progress}%</span>
                </div>
                <div className="progress-bar"><div className="progress-fill" style={{ width: `${order.progress}%` }} /></div>
              </div>
              <div className="flex items-end gap-4">
                <div className="flex-1">
                  <label className="text-xs text-charcoal-lighter mb-1 block">更新进度</label>
                  <input type="range" min={0} max={100} value={progressVal[order.id] ?? order.progress}
                    onChange={e => setProgressVal(prev => ({ ...prev, [order.id]: Number(e.target.value) }))}
                    className="w-full accent-gold" />
                  <span className="text-xs text-charcoal-lighter">{progressVal[order.id] ?? order.progress}%</span>
                </div>
                <div className="flex-1">
                  <label className="text-xs text-charcoal-lighter mb-1 block">异常说明</label>
                  <input value={anomaly[order.id] || ''} onChange={e => setAnomaly(prev => ({ ...prev, [order.id]: e.target.value }))}
                    className="input-field text-xs" placeholder="无异常则留空" />
                </div>
                <button onClick={() => handleUpdate(order.id)} className="btn-gold text-sm shrink-0">更新</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function ProdMessageTab() {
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
