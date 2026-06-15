import { useState, useRef, useEffect } from 'react'
import { Bell } from 'lucide-react'
import { useNotificationStore } from '@/stores/notificationStore'
import { useNavigate } from 'react-router-dom'

export default function NotificationCenter() {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const { notifications, unreadCount, fetchNotifications, markAsRead } = useNotificationStore()
  const navigate = useNavigate()

  useEffect(() => {
    fetchNotifications()
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [fetchNotifications])

  const handleNotifClick = async (id: string, orderId: string, isRead: boolean) => {
    if (!isRead) await markAsRead(id)
    setOpen(false)
    if (orderId) navigate(`/customer/order/${orderId}`)
  }

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen(!open)} className="relative p-2 text-ivory hover:text-gold transition-colors">
        <Bell size={20} />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-danger text-white text-[10px] font-bold rounded-full flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-80 max-h-96 overflow-y-auto bg-charcoal-light rounded-xl shadow-2xl border border-charcoal-lighter/50 z-50">
          <div className="p-3 border-b border-charcoal-lighter/50">
            <h3 className="text-ivory font-display text-sm">消息通知</h3>
          </div>
          {notifications.length === 0 ? (
            <div className="p-6 text-center text-charcoal-lighter text-sm">暂无消息</div>
          ) : (
            <div className="divide-y divide-charcoal-lighter/30">
              {notifications.slice(0, 10).map(n => (
                <button
                  key={n.id}
                  onClick={() => handleNotifClick(n.id, n.relatedOrderId, n.isRead)}
                  className={`w-full text-left p-3 hover:bg-charcoal-lighter/30 transition-colors ${!n.isRead ? 'bg-gold/5' : ''}`}
                >
                  <div className="flex items-start gap-2">
                    {!n.isRead && <span className="w-2 h-2 rounded-full bg-gold mt-1.5 shrink-0" />}
                    <div className="flex-1 min-w-0">
                      <p className="text-ivory text-sm font-medium truncate">{n.title}</p>
                      <p className="text-charcoal-lighter text-xs mt-0.5 line-clamp-2">{n.content}</p>
                      <p className="text-charcoal-lighter/60 text-[10px] mt-1">{new Date(n.createdAt).toLocaleString()}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
