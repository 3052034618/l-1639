import { useState, useEffect } from 'react'
import { useAuthStore } from '@/stores/authStore'
import { useNotificationStore } from '@/stores/notificationStore'
import { requirements, orders, complaints } from '@/lib/api'
import type { Order, DesignerMatch, Complaint } from '@/types'
import StatusBadge from '@/components/StatusBadge'
import { Upload, Star, Lock, MessageSquare, Filter, FileText, Send, Image as ImageIcon } from 'lucide-react'

const TABS = ['提交需求', '设计师推荐', '我的订单', '投诉管理', '消息中心']
const STYLES = ['现代简约', '北欧风格', '中式古典', '美式乡村', '轻奢风格', '工业风格']

export default function CustomerDashboard() {
  const [activeTab, setActiveTab] = useState(0)
  return (
    <div>
      <div className="flex items-center gap-1 border-b border-ivory-dark/50 mb-6">
        {TABS.map((tab, i) => (
          <button key={tab} onClick={() => setActiveTab(i)}
            className={`px-4 py-3 text-sm transition-all ${activeTab === i ? 'tab-active' : 'tab-inactive'}`}>
            {tab}
          </button>
        ))}
      </div>
      {activeTab === 0 && <RequirementTab />}
      {activeTab === 1 && <DesignerMatchTab />}
      {activeTab === 2 && <MyOrdersTab />}
      {activeTab === 3 && <ComplaintTab />}
      {activeTab === 4 && <MessageTab />}
    </div>
  )
}

function RequirementTab() {
  const [style, setStyle] = useState('')
  const [budgetMin, setBudgetMin] = useState(10000)
  const [budgetMax, setBudgetMax] = useState(100000)
  const [desc, setDesc] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const fd = new FormData()
      if (file) fd.append('floorPlan', file)
      fd.append('stylePreference', style)
      fd.append('budgetMin', String(budgetMin))
      fd.append('budgetMax', String(budgetMax))
      fd.append('description', desc)
      await requirements.create(fd)
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } catch {} finally { setLoading(false) }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
      <div className="card">
        <h3 className="font-display text-lg text-charcoal mb-4">上传户型图</h3>
        <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-ivory-dark rounded-xl cursor-pointer hover:border-gold transition-colors bg-ivory-dark/20">
          <Upload size={28} className="text-charcoal-lighter mb-2" />
          <span className="text-sm text-charcoal-lighter">{file ? file.name : '点击上传户型图'}</span>
          <input type="file" className="hidden" accept="image/*" onChange={e => setFile(e.target.files?.[0] || null)} />
        </label>
      </div>
      <div className="card">
        <h3 className="font-display text-lg text-charcoal mb-4">风格偏好</h3>
        <div className="grid grid-cols-3 gap-3">
          {STYLES.map(s => (
            <button key={s} type="button" onClick={() => setStyle(s)}
              className={`p-3 rounded-xl border-2 text-sm font-medium transition-all ${style === s ? 'border-gold bg-gold/10 text-gold-dark' : 'border-ivory-dark/50 text-charcoal-lighter hover:border-gold/50'}`}>
              {s}
            </button>
          ))}
        </div>
      </div>
      <div className="card">
        <h3 className="font-display text-lg text-charcoal mb-4">预算范围</h3>
        <div className="space-y-4">
          <div>
            <label className="text-sm text-charcoal-lighter">最低: ¥{budgetMin.toLocaleString()}</label>
            <input type="range" min={5000} max={500000} step={5000} value={budgetMin}
              onChange={e => setBudgetMin(Number(e.target.value))} className="w-full accent-gold" />
          </div>
          <div>
            <label className="text-sm text-charcoal-lighter">最高: ¥{budgetMax.toLocaleString()}</label>
            <input type="range" min={10000} max={1000000} step={10000} value={budgetMax}
              onChange={e => setBudgetMax(Number(e.target.value))} className="w-full accent-gold" />
          </div>
          <p className="text-gold font-semibold">¥{budgetMin.toLocaleString()} - ¥{budgetMax.toLocaleString()}</p>
        </div>
      </div>
      <div className="card">
        <h3 className="font-display text-lg text-charcoal mb-4">详细描述</h3>
        <textarea value={desc} onChange={e => setDesc(e.target.value)} rows={4} className="input-field" placeholder="请描述您的具体需求..." />
      </div>
      {success && <p className="text-emerald text-sm font-medium">需求提交成功！</p>}
      <button type="submit" disabled={loading} className="btn-gold"><Send size={16} className="inline mr-1" />{loading ? '提交中...' : '提交需求'}</button>
    </form>
  )
}

function DesignerMatchTab() {
  const [designers, setDesigners] = useState<DesignerMatch[]>([])
  const [loading, setLoading] = useState(false)
  const [reqId, setReqId] = useState('')

  const handleMatch = async () => {
    if (!reqId) return
    setLoading(true)
    try { setDesigners(await orders.matchDesigners(reqId)) } catch {} finally { setLoading(false) }
  }

  const handleLock = async (did: string) => {
    try {
      await orders.lockDesigner(reqId || 'new', did)
      setDesigners(prev => prev.map(d => ({ ...d, isAvailable: d.designer.id === did ? false : d.isAvailable })))
    } catch {}
  }

  return (
    <div>
      <div className="card mb-6 flex items-end gap-4">
        <div className="flex-1">
          <label className="text-sm text-charcoal-lighter mb-1 block">需求ID</label>
          <input value={reqId} onChange={e => setReqId(e.target.value)} className="input-field" placeholder="输入需求ID" />
        </div>
        <button onClick={handleMatch} disabled={loading} className="btn-gold shrink-0">{loading ? '匹配中...' : '匹配设计师'}</button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {designers.map(({ designer, matchScore, rating, isAvailable }) => (
          <div key={designer.id} className="card flex flex-col items-center text-center">
            <div className="w-20 h-20 rounded-full bg-charcoal/10 flex items-center justify-center mb-3 relative">
              <span className="text-2xl font-display text-gold">{designer.name[0]}</span>
              <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-gold text-charcoal text-xs font-bold flex items-center justify-center">{matchScore}%</div>
            </div>
            <h4 className="font-display text-base text-charcoal">{designer.name}</h4>
            <p className="text-charcoal-lighter text-xs mt-1">{designer.styleTags}</p>
            <div className="flex items-center gap-0.5 mt-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} size={14} className={i < Math.round(rating) ? 'fill-gold text-gold' : 'text-ivory-dark'} />
              ))}
              <span className="text-xs text-charcoal-lighter ml-1">{rating.toFixed(1)}</span>
            </div>
            <div className={`mt-2 text-xs font-medium ${isAvailable ? 'text-emerald' : 'text-charcoal-lighter'}`}>
              {isAvailable ? '空闲可接单' : '忙碌中'}
            </div>
            <button onClick={() => handleLock(designer.id)} disabled={!isAvailable}
              className="mt-3 btn-gold text-sm flex items-center gap-1 disabled:opacity-50"><Lock size={14} />锁定设计师</button>
          </div>
        ))}
      </div>
    </div>
  )
}

function MyOrdersTab() {
  const [orderList, setOrderList] = useState<Order[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const fetchOrders = async () => {
      setLoading(true)
      try { setOrderList(await orders.list()) } catch {} finally { setLoading(false) }
    }
    fetchOrders()
  }, [])

  return (
    <div>
      {loading ? (
        <p className="text-charcoal-lighter text-sm">加载中...</p>
      ) : orderList.length === 0 ? (
        <div className="card text-center text-charcoal-lighter py-12">暂无订单</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {orderList.map(order => (
            <a key={order.id} href={`/customer/order/${order.id}`} className="card hover:shadow-lg transition-shadow block">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-charcoal">订单 #{order.id.slice(0, 8)}</span>
                <StatusBadge status={order.status} />
              </div>
              <div className="progress-bar mb-2"><div className="progress-fill" style={{ width: `${order.progress}%` }} /></div>
              <div className="flex items-center justify-between text-xs text-charcoal-lighter">
                <span>设计师: {order.designer?.name || '待分配'}</span>
                <span className="text-gold font-semibold">¥{order.totalQuote?.toLocaleString() || '-'}</span>
              </div>
            </a>
          ))}
        </div>
      )}
    </div>
  )
}

function ComplaintTab() {
  const [list, setList] = useState<Complaint[]>([])
  const [orderId, setOrderId] = useState('')
  const [desc, setDesc] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => { complaints.list().then(setList).catch(() => {}) }, [])

  const handleFile = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try { await complaints.create({ orderId, description: desc, photos: [] }); setDesc(''); setOrderId('') } catch {} finally { setLoading(false) }
  }

  return (
    <div className="space-y-6">
      <div className="card max-w-xl">
        <h3 className="font-display text-lg text-charcoal mb-4">发起投诉</h3>
        <form onSubmit={handleFile} className="space-y-4">
          <input value={orderId} onChange={e => setOrderId(e.target.value)} className="input-field" placeholder="订单ID" required />
          <textarea value={desc} onChange={e => setDesc(e.target.value)} className="input-field" rows={3} placeholder="投诉描述" required />
          <label className="flex items-center gap-2 text-sm text-charcoal-lighter cursor-pointer">
            <ImageIcon size={16} /> 上传照片 <input type="file" className="hidden" accept="image/*" multiple />
          </label>
          <button type="submit" disabled={loading} className="btn-danger text-sm">{loading ? '提交中...' : '提交投诉'}</button>
        </form>
      </div>
      <div>
        <h3 className="font-display text-lg text-charcoal mb-4">投诉记录</h3>
        {list.length === 0 ? <p className="text-charcoal-lighter text-sm">暂无投诉记录</p> : (
          <div className="space-y-3">
            {list.map(c => (
              <div key={c.id} className="card">
                <div className="flex items-center justify-between">
                  <span className="text-sm">订单 #{c.orderId.slice(0, 8)}</span>
                  <span className={`badge ${c.status === 'resolved' ? 'badge-completed' : c.status === 'rejected' ? 'badge-rework' : 'badge-designing'}`}>
                    {c.status === 'pending' ? '待处理' : c.status === 'processing' ? '处理中' : c.status === 'resolved' ? '已解决' : '已驳回'}
                  </span>
                </div>
                <p className="text-sm text-charcoal-lighter mt-2">{c.description}</p>
                {c.compensationAmount > 0 && <p className="text-sm text-gold mt-1">赔偿: ¥{c.compensationAmount.toLocaleString()}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function MessageTab() {
  const { notifications, unreadCount, markAsRead } = useNotificationStore()
  const [filter, setFilter] = useState('all')
  const filtered = filter === 'all' ? notifications : notifications.filter(n => n.type === filter)

  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <Filter size={16} className="text-charcoal-lighter" />
        {['all', 'order', 'system', 'quality'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`text-xs px-3 py-1 rounded-full ${filter === f ? 'bg-gold text-charcoal' : 'bg-ivory-dark/50 text-charcoal-lighter'}`}>
            {f === 'all' ? '全部' : f === 'order' ? '订单' : f === 'system' ? '系统' : '质检'}
          </button>
        ))}
        <span className="text-xs text-charcoal-lighter ml-auto">{unreadCount} 条未读</span>
      </div>
      {filtered.length === 0 ? <div className="card text-center text-charcoal-lighter py-12">暂无消息</div> : (
        <div className="space-y-2">
          {filtered.map(n => (
            <div key={n.id} onClick={() => markAsRead(n.id)}
              className={`card cursor-pointer hover:shadow-lg ${!n.isRead ? 'border-l-4 border-l-gold' : ''}`}>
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
