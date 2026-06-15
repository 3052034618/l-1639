import type { OrderStatus } from '@/types'
import { STATUS_LABELS } from '@/types'
import { Check } from 'lucide-react'

const STEPS: OrderStatus[] = ['created', 'designing', 'designed', 'confirmed', 'paid', 'producing', 'inspecting', 'completed']

interface OrderTimelineProps {
  currentStatus: OrderStatus
  hasComplaint?: boolean
  hasRework?: boolean
}

export default function OrderTimeline({ currentStatus, hasComplaint, hasRework }: OrderTimelineProps) {
  const currentIndex = STEPS.indexOf(currentStatus)
  const isSpecialStatus = currentStatus === 'complained' || currentStatus === 'rework'

  const displaySteps = hasRework
    ? [...STEPS.slice(0, 7), 'rework' as OrderStatus, 'completed' as OrderStatus]
    : STEPS

  const getStepStatus = (index: number) => {
    if (isSpecialStatus && index <= currentIndex) return 'completed'
    if (index < currentIndex) return 'completed'
    if (index === currentIndex) return 'current'
    return 'upcoming'
  }

  return (
    <div className="w-full">
      <div className="flex items-center justify-between">
        {displaySteps.map((step, index) => {
          const status = getStepStatus(index)
          return (
            <div key={step} className="flex items-center flex-1 last:flex-none">
              <div className="flex flex-col items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                  status === 'completed' ? 'bg-emerald text-white' :
                  status === 'current' ? 'bg-gold text-charcoal ring-4 ring-gold/30' :
                  'bg-ivory-dark text-charcoal-lighter'
                }`}>
                  {status === 'completed' ? <Check size={14} /> : index + 1}
                </div>
                <span className={`mt-1.5 text-[10px] whitespace-nowrap ${
                  status === 'current' ? 'text-gold font-semibold' :
                  status === 'completed' ? 'text-emerald' : 'text-charcoal-lighter'
                }`}>
                  {STATUS_LABELS[step] || step}
                </span>
              </div>
              {index < displaySteps.length - 1 && (
                <div className={`flex-1 h-0.5 mx-1 mt-[-16px] ${
                  status === 'completed' ? 'bg-emerald' : 'bg-ivory-dark'
                }`} />
              )}
            </div>
          )
        })}
      </div>
      {hasComplaint && (
        <div className="mt-2 flex items-center gap-2 text-danger text-xs">
          <span className="badge-complained">投诉中</span>
          <span>订单存在投诉，请关注处理进度</span>
        </div>
      )}
    </div>
  )
}
