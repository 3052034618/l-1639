import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'
import { orders, inspections } from '@/lib/api'
import type { Order, Inspection } from '@/types'
import StatusBadge from '@/components/StatusBadge'
import OrderTimeline from '@/components/OrderTimeline'
import { ArrowLeft, FileText, Box, Factory, ShieldCheck, Download, CheckCircle, CreditCard, AlertCircle } from 'lucide-react'

const DETAIL_TABS = ['基本信息', '设计方案', '生产进度', '质检记录', '文件下载']

export default function OrderDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const [order, setOrder] = useState<Order | null>(null)
  const [inspList, setInspList] = useState<Inspection[]>([])
  const [activeTab, setActiveTab] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) return
    setLoading(true)
    Promise.all([
      orders.getById(id),
      inspections.list(`orderId=${id}`),
    ]).then(([o, insps]) => {
      setOrder(o)
      setInspList(insps)
    }).catch(() => {}).finally(() => setLoading(false))
  }, [id])

  const handleConfirm = async () => {
    if (!id) return
    try { setOrder(await orders.confirm(id)) } catch {}
  }

  const handlePay = async () => {
    if (!id) return
    try { await orders.pay(id, { method: 'alipay' }); setOrder(await orders.getById(id)) } catch {}
  }

  if (loading) return <p className="text-charcoal-lighter text-sm">加载中...</p>
  if (!order) return <div className="card text-center text-charcoal-lighter py-12">订单不存在</div>

  const isCustomer = user?.role === 'customer'
  const isDesigner = user?.role === 'designer'
  const canConfirm = isCustomer && order.status === 'designed'
  const canPay = isCustomer && order.status === 'confirmed'

  return (
    <div>
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-charcoal-lighter hover:text-charcoal transition-colors mb-4">
        <ArrowLeft size={18} /> 返回
      </button>

      <div className="card mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <h2 className="font-display text-xl text-charcoal">订单 #{order.id.slice(0, 8)}</h2>
            <StatusBadge status={order.status} />
          </div>
          <div className="flex items-center gap-2">
            {canConfirm && <button onClick={handleConfirm} className="btn-emerald text-sm flex items-center gap-1"><CheckCircle size={14} />确认方案</button>}
            {canPay && <button onClick={handlePay} className="btn-gold text-sm flex items-center gap-1"><CreditCard size={14} />去付款</button>}
          </div>
        </div>
        <OrderTimeline currentStatus={order.status} hasComplaint={order.status === 'complained'} hasRework={order.status === 'rework'} />
      </div>

      <div className="flex items-center gap-1 border-b border-ivory-dark/50 mb-6">
        {DETAIL_TABS.map((tab, i) => (
          <button key={tab} onClick={() => setActiveTab(i)}
            className={`px-4 py-3 text-sm transition-all ${activeTab === i ? 'tab-active' : 'tab-inactive'}`}>{tab}</button>
        ))}
      </div>

      {activeTab === 0 && <BasicInfo order={order} />}
      {activeTab === 1 && <DesignInfo order={order} />}
      {activeTab === 2 && <ProductionInfo order={order} />}
      {activeTab === 3 && <QualityInfo inspections={inspList} />}
      {activeTab === 4 && <FilesInfo order={order} />}
    </div>
  )
}

function BasicInfo({ order }: { order: Order }) {
  return (
    <div className="grid grid-cols-2 gap-6">
      <div className="card">
        <h3 className="font-display text-base text-charcoal mb-4 flex items-center gap-2"><FileText size={18} className="text-gold" />订单信息</h3>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between"><span className="text-charcoal-lighter">订单ID</span><span className="font-medium">{order.id.slice(0, 12)}</span></div>
          <div className="flex justify-between"><span className="text-charcoal-lighter">创建时间</span><span>{new Date(order.createdAt).toLocaleString()}</span></div>
          <div className="flex justify-between"><span className="text-charcoal-lighter">更新时间</span><span>{new Date(order.updatedAt).toLocaleString()}</span></div>
          <div className="flex justify-between"><span className="text-charcoal-lighter">总报价</span><span className="text-gold font-bold">¥{order.totalQuote?.toLocaleString() || '-'}</span></div>
        </div>
      </div>
      <div className="card">
        <h3 className="font-display text-base text-charcoal mb-4 flex items-center gap-2"><FileText size={18} className="text-gold" />人员信息</h3>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between"><span className="text-charcoal-lighter">客户</span><span className="font-medium">{order.customer?.name || '-'}</span></div>
          <div className="flex justify-between"><span className="text-charcoal-lighter">设计师</span><span className="font-medium">{order.designer?.name || '待分配'}</span></div>
          <div className="flex justify-between"><span className="text-charcoal-lighter">需求ID</span><span>{order.requirementId?.slice(0, 12) || '-'}</span></div>
        </div>
      </div>
    </div>
  )
}

function DesignInfo({ order }: { order: Order }) {
  return (
    <div className="space-y-6">
      <div className="card">
        <h3 className="font-display text-base text-charcoal mb-4 flex items-center gap-2"><Box size={18} className="text-gold" />3D预览</h3>
        <div className="aspect-video bg-ivory-dark/30 rounded-xl flex items-center justify-center">
          <div className="text-center text-charcoal-lighter">
            <Box size={48} className="mx-auto mb-2 text-gold/50" />
            <p className="text-sm">3D预览功能开发中</p>
            {order.designFileUrl && <p className="text-xs text-gold mt-1">{order.designFileUrl}</p>}
          </div>
        </div>
      </div>
      <div className="card">
        <h3 className="font-display text-base text-charcoal mb-4">BOM 材料清单</h3>
        {order.materials && order.materials.length > 0 ? (
          <table className="w-full text-sm">
            <thead><tr className="text-charcoal-lighter text-xs border-b border-ivory-dark/50">
              <th className="pb-2 text-left">名称</th><th className="pb-2 text-left">规格</th>
              <th className="pb-2 text-right">数量</th><th className="pb-2 text-right">单价</th><th className="pb-2 text-right">小计</th>
            </tr></thead>
            <tbody>
              {order.materials.map(m => (
                <tr key={m.id} className="border-b border-ivory-dark/20">
                  <td className="py-2 font-medium text-charcoal">{m.name}</td>
                  <td className="py-2 text-charcoal-lighter">{m.specification}</td>
                  <td className="py-2 text-right">{m.quantity} {m.unit}</td>
                  <td className="py-2 text-right">¥{m.unitPrice.toLocaleString()}</td>
                  <td className="py-2 text-right text-gold font-semibold">¥{m.totalPrice.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-ivory-dark">
                <td colSpan={4} className="py-2 text-right font-medium text-charcoal">合计</td>
                <td className="py-2 text-right text-gold font-bold">¥{order.totalQuote?.toLocaleString() || '-'}</td>
              </tr>
            </tfoot>
          </table>
        ) : <p className="text-charcoal-lighter text-sm">暂无材料清单</p>}
      </div>
    </div>
  )
}

function ProductionInfo({ order }: { order: Order }) {
  return (
    <div className="grid grid-cols-2 gap-6">
      <div className="card">
        <h3 className="font-display text-base text-charcoal mb-4 flex items-center gap-2"><Factory size={18} className="text-gold" />生产信息</h3>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between"><span className="text-charcoal-lighter">产线</span><span className="font-medium">{order.productionLine || '待分配'}</span></div>
          <div className="flex justify-between"><span className="text-charcoal-lighter">计划日期</span><span>{order.scheduledDate || '-'}</span></div>
        </div>
      </div>
      <div className="card">
        <h3 className="font-display text-base text-charcoal mb-4">生产进度</h3>
        <div className="flex items-center justify-center py-8">
          <div className="text-center">
            <div className="w-24 h-24 rounded-full border-4 border-gold flex items-center justify-center mb-3 mx-auto">
              <span className="text-3xl font-display font-bold text-gold">{order.progress}%</span>
            </div>
            <div className="progress-bar w-48 mx-auto"><div className="progress-fill" style={{ width: `${order.progress}%` }} /></div>
          </div>
        </div>
      </div>
    </div>
  )
}

function QualityInfo({ inspections }: { inspections: Inspection[] }) {
  return (
    <div>
      {inspections.length === 0 ? <div className="card text-center text-charcoal-lighter py-12">暂无质检记录</div> : (
        <div className="space-y-4">
          {inspections.map(insp => (
            <div key={insp.id} className="card">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <ShieldCheck size={20} className="text-gold" />
                  <span className="text-sm font-medium">质检 #{insp.id.slice(0, 8)}</span>
                </div>
                <span className={`badge ${insp.result === 'pass' ? 'badge-completed' : insp.result === 'rework' ? 'badge-rework' : 'badge-designing'}`}>
                  {insp.result === 'pass' ? '通过' : insp.result === 'rework' ? '返工' : '待检'}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div><span className="text-charcoal-lighter">照片: </span>{insp.photos.length} 张</div>
                <div><span className="text-charcoal-lighter">测量: </span>{insp.measurements.length} 项</div>
                <div><span className="text-charcoal-lighter">偏差: </span><span className={insp.deviations.length > 0 ? 'text-danger' : 'text-emerald'}>{insp.deviations.length} 项</span></div>
              </div>
              {insp.remark && <p className="text-sm text-charcoal-lighter mt-2 bg-ivory-dark/20 rounded-lg p-2">{insp.remark}</p>}
              <p className="text-[10px] text-charcoal-lighter/60 mt-2">{new Date(insp.createdAt).toLocaleString()}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function FilesInfo({ order }: { order: Order }) {
  const files = [
    { name: '设计方案', url: order.designFileUrl },
    ...(order.materials || []).map(m => ({ name: `${m.name} 规格`, url: '' })),
  ].filter(f => f.name)

  return (
    <div>
      {files.length === 0 ? <div className="card text-center text-charcoal-lighter py-12">暂无文件</div> : (
        <div className="space-y-3">
          {files.map((f, i) => (
            <div key={i} className="card flex items-center justify-between">
              <div className="flex items-center gap-3">
                <FileText size={20} className="text-gold" />
                <span className="text-sm font-medium text-charcoal">{f.name}</span>
              </div>
              {f.url ? (
                <a href={f.url} className="btn-outline text-xs flex items-center gap-1"><Download size={12} />下载</a>
              ) : (
                <span className="text-xs text-charcoal-lighter">暂无文件</span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
