import { useState, useEffect } from 'react'
import { useNotificationStore } from '@/stores/notificationStore'
import { inspections, orders } from '@/lib/api'
import type { Inspection, Order } from '@/types'
import StatusBadge from '@/components/StatusBadge'
import { CheckSquare, ClipboardCheck, AlertTriangle, MessageSquare, Filter, CheckCircle, XCircle, Camera, Ruler } from 'lucide-react'

const TABS = ['待质检任务', '质检比对', '返工记录', '消息中心']

export default function QualityDashboard() {
  const [activeTab, setActiveTab] = useState(0)
  return (
    <div>
      <div className="flex items-center gap-1 border-b border-ivory-dark/50 mb-6">
        {TABS.map((tab, i) => (
          <button key={tab} onClick={() => setActiveTab(i)}
            className={`px-4 py-3 text-sm transition-all ${activeTab === i ? 'tab-active' : 'tab-inactive'}`}>{tab}</button>
        ))}
      </div>
      {activeTab === 0 && <PendingInspectionsTab />}
      {activeTab === 1 && <CompareTab />}
      {activeTab === 2 && <ReworkTab />}
      {activeTab === 3 && <QualityMessageTab />}
    </div>
  )
}

function PendingInspectionsTab() {
  const [pending, setPending] = useState<Inspection[]>([])

  useEffect(() => { inspections.pending().then(setPending).catch(() => {}) }, [])

  return (
    <div>
      {pending.length === 0 ? <div className="card text-center text-charcoal-lighter py-12">暂无待质检任务</div> : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {pending.map(insp => (
            <div key={insp.id} className="card">
              <div className="flex items-center gap-3 mb-3">
                <CheckSquare size={20} className="text-gold" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-charcoal">订单 #{insp.orderId.slice(0, 8)}</p>
                  <p className="text-xs text-charcoal-lighter">质检员: {insp.inspectorId.slice(0, 8)}</p>
                </div>
                <span className="badge-designing">待检</span>
              </div>
              <div className="flex items-center gap-2 mb-3">
                <Camera size={14} className="text-charcoal-lighter" />
                <span className="text-xs text-charcoal-lighter">{insp.photos.length} 张照片</span>
                <Ruler size={14} className="text-charcoal-lighter ml-2" />
                <span className="text-xs text-charcoal-lighter">{insp.measurements.length} 项测量</span>
              </div>
              <a href={`/quality/inspect/${insp.id}`} className="btn-gold text-sm w-full block text-center">开始质检</a>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function CompareTab() {
  const [orderId, setOrderId] = useState('')
  const [order, setOrder] = useState<Order | null>(null)
  const [insp, setInsp] = useState<Inspection | null>(null)
  const [remark, setRemark] = useState('')
  const [deviations, setDeviations] = useState<string[]>([])

  const loadOrder = async () => {
    if (!orderId) return
    try {
      const o = await orders.getById(orderId)
      setOrder(o)
      const insps = await inspections.list(`orderId=${orderId}`)
      if (insps.length > 0) setInsp(insps[0])
    } catch {}
  }

  const handleResult = async (result: 'pass' | 'rework') => {
    if (!insp) return
    try {
      await inspections.create({
        orderId: insp.orderId,
        result,
        photos: insp.photos,
        measurements: insp.measurements,
        deviations,
        remark,
      })
      setRemark(''); setDeviations([])
    } catch {}
  }

  return (
    <div>
      <div className="card mb-6 flex items-end gap-4">
        <div className="flex-1">
          <label className="text-xs text-charcoal-lighter mb-1 block">订单ID</label>
          <input value={orderId} onChange={e => setOrderId(e.target.value)} className="input-field" placeholder="输入订单ID" />
        </div>
        <button onClick={loadOrder} className="btn-gold shrink-0">加载</button>
      </div>

      {order && insp && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <div className="card">
              <h3 className="font-display text-base text-charcoal mb-3 flex items-center gap-2">
                <ClipboardCheck size={18} className="text-gold" />设计方案
              </h3>
              <div className="aspect-square bg-ivory-dark/30 rounded-xl flex items-center justify-center text-charcoal-lighter text-sm">
                {order.designFileUrl ? (
                  <div className="text-center">
                    <p className="text-gold font-semibold mb-1">设计文件</p>
                    <p className="text-xs">{order.designFileUrl}</p>
                  </div>
                ) : '暂无设计文件'}
              </div>
            </div>
            <div className="card">
              <h3 className="font-display text-base text-charcoal mb-3 flex items-center gap-2">
                <Camera size={18} className="text-gold" />实物照片
              </h3>
              <div className="aspect-square bg-ivory-dark/30 rounded-xl flex items-center justify-center text-charcoal-lighter text-sm">
                {insp.photos.length > 0 ? (
                  <p className="text-gold font-semibold">{insp.photos.length} 张照片</p>
                ) : '暂无实物照片'}
              </div>
            </div>
          </div>

          <div className="card">
            <h3 className="font-display text-base text-charcoal mb-3">尺寸测量比对</h3>
            {insp.measurements.length > 0 ? (
              <table className="w-full text-sm">
                <thead><tr className="text-charcoal-lighter text-xs border-b border-ivory-dark/50">
                  <th className="pb-2 text-left">测量项</th><th className="pb-2 text-right">偏差</th>
                </tr></thead>
                <tbody>
                  {insp.measurements.map((m, i) => (
                    <tr key={i} className="border-b border-ivory-dark/20">
                      <td className="py-2">{m}</td>
                      <td className="py-2 text-right">
                        {insp.deviations.includes(m) ? <span className="text-danger font-semibold">偏差超标</span> : <span className="text-emerald">合格</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : <p className="text-charcoal-lighter text-sm">暂无测量数据</p>}
          </div>

          <div className="card">
            <h3 className="font-display text-base text-charcoal mb-3">质检备注</h3>
            <textarea value={remark} onChange={e => setRemark(e.target.value)} className="input-field" rows={3} placeholder="输入质检备注..." />
          </div>

          <div className="flex items-center gap-4">
            <button onClick={() => handleResult('pass')} className="btn-emerald flex items-center gap-2">
              <CheckCircle size={18} />通过
            </button>
            <button onClick={() => handleResult('rework')} className="btn-danger flex items-center gap-2">
              <XCircle size={18} />返工
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function ReworkTab() {
  const [reworkList, setReworkList] = useState<Inspection[]>([])

  useEffect(() => { inspections.list('result=rework').then(setReworkList).catch(() => {}) }, [])

  return (
    <div>
      {reworkList.length === 0 ? <div className="card text-center text-charcoal-lighter py-12">暂无返工记录</div> : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-charcoal-lighter text-xs border-b border-ivory-dark/50">
              <th className="pb-2 text-left">质检ID</th><th className="pb-2 text-left">订单ID</th>
              <th className="pb-2 text-left">偏差项</th><th className="pb-2 text-left">备注</th><th className="pb-2 text-left">日期</th>
            </tr></thead>
            <tbody>
              {reworkList.map(r => (
                <tr key={r.id} className="border-b border-ivory-dark/20 hover:bg-ivory-dark/10">
                  <td className="py-3 font-medium text-charcoal">#{r.id.slice(0, 8)}</td>
                  <td className="py-3">#{r.orderId.slice(0, 8)}</td>
                  <td className="py-3"><span className="text-danger">{r.deviations.length} 项</span></td>
                  <td className="py-3 text-charcoal-lighter">{r.remark || '-'}</td>
                  <td className="py-3 text-charcoal-lighter">{new Date(r.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

function QualityMessageTab() {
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
