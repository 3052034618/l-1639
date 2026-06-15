import { create } from 'zustand'
import type { Notification } from '@/types'
import { notifications as notifApi } from '@/lib/api'

interface NotificationState {
  notifications: Notification[]
  unreadCount: number
  fetchNotifications: () => Promise<void>
  markAsRead: (id: string) => Promise<void>
  addNotification: (notification: Notification) => void
}

export const useNotificationStore = create<NotificationState>((set, get) => ({
  notifications: [],
  unreadCount: 0,
  fetchNotifications: async () => {
    try {
      const data = await notifApi.list()
      const unread = data.filter(n => !n.isRead).length
      set({ notifications: data, unreadCount: unread })
    } catch {
      set({ notifications: [], unreadCount: 0 })
    }
  },
  markAsRead: async (id) => {
    try {
      await notifApi.markRead(id)
      const updated = get().notifications.map(n =>
        n.id === id ? { ...n, isRead: true } : n
      )
      set({ notifications: updated, unreadCount: updated.filter(n => !n.isRead).length })
    } catch {}
  },
  addNotification: (notification) => {
    const updated = [notification, ...get().notifications]
    set({ notifications: updated, unreadCount: updated.filter(n => !n.isRead).length })
  },
}))
