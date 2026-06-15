import { create } from 'zustand'
import type { User, Role } from '@/types'
import { auth } from '@/lib/api'

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  login: (phone: string, password: string) => Promise<void>
  register: (name: string, phone: string, email: string, password: string, role: Role) => Promise<void>
  logout: () => void
  loadFromStorage: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  login: async (phone, password) => {
    const res = await auth.login({ phone, password })
    localStorage.setItem('token', res.token)
    set({ user: res.user, token: res.token, isAuthenticated: true })
  },
  register: async (name, phone, email, password, role) => {
    const res = await auth.register({ name, phone, email, password, role })
    localStorage.setItem('token', res.token)
    set({ user: res.user, token: res.token, isAuthenticated: true })
  },
  logout: () => {
    localStorage.removeItem('token')
    set({ user: null, token: null, isAuthenticated: false })
  },
  loadFromStorage: () => {
    const token = localStorage.getItem('token')
    if (token) {
      auth.me().then(user => {
        set({ user, token, isAuthenticated: true })
      }).catch(() => {
        localStorage.removeItem('token')
        set({ user: null, token: null, isAuthenticated: false })
      })
    }
  },
}))
