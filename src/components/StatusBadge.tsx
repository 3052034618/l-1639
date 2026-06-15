import { type OrderStatus, STATUS_LABELS } from '@/types'

const statusConfig: Record<OrderStatus, { className: string }> = {
  created: { className: 'badge-created' },
  designing: { className: 'badge-designing' },
  designed: { className: 'badge-designed' },
  confirmed: { className: 'badge-confirmed' },
  paid: { className: 'badge-paid' },
  producing: { className: 'badge-producing' },
  inspecting: { className: 'badge-inspecting' },
  rework: { className: 'badge-rework' },
  completed: { className: 'badge-completed' },
  complained: { className: 'badge-complained' },
}

interface StatusBadgeProps {
  status: OrderStatus
  className?: string
}

export default function StatusBadge({ status, className = '' }: StatusBadgeProps) {
  const config = statusConfig[status] || statusConfig.created
  return (
    <span className={`${config.className} ${className}`}>
      {STATUS_LABELS[status] || status}
    </span>
  )
}
