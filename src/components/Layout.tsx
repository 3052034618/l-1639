import { useState } from 'react'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'
import NotificationCenter from '@/components/NotificationCenter'
import type { Role } from '@/types'
import { ROLE_LABELS } from '@/types'
import {
  FileText, Package, MessageSquare, Palette, LayoutDashboard,
  BarChart3, Calendar, Monitor, ClipboardCheck, AlertTriangle,
  DollarSign, TrendingUp, CheckSquare, ArrowLeft, ArrowRight,
  LogOut, ChevronLeft, ChevronRight,
} from 'lucide-react'

interface NavItem {
  label: string
  icon: React.ElementType
  path: string
}

const NAV_MAP: Record<Role, NavItem[]> = {
  customer: [
    { label: '提交需求', icon: FileText, path: '/customer' },
    { label: '我的订单', icon: Package, path: '/customer?tab=orders' },
    { label: '投诉管理', icon: MessageSquare, path: '/customer?tab=complaints' },
    { label: '消息中心', icon: MessageSquare, path: '/customer?tab=messages' },
  ],
  designer: [
    { label: '待接订单', icon: FileText, path: '/designer' },
    { label: '方案设计', icon: Palette, path: '/designer?tab=design' },
    { label: '订单管理', icon: LayoutDashboard, path: '/designer?tab=orders' },
    { label: '绩效看板', icon: BarChart3, path: '/designer?tab=performance' },
    { label: '消息中心', icon: MessageSquare, path: '/designer?tab=messages' },
  ],
  production: [
    { label: '排产管理', icon: Calendar, path: '/production' },
    { label: '产线监控', icon: Monitor, path: '/production?tab=lines' },
    { label: '进度更新', icon: ClipboardCheck, path: '/production?tab=progress' },
    { label: '消息中心', icon: MessageSquare, path: '/production?tab=messages' },
  ],
  quality: [
    { label: '待质检任务', icon: CheckSquare, path: '/quality' },
    { label: '质检比对', icon: ClipboardCheck, path: '/quality?tab=compare' },
    { label: '返工记录', icon: AlertTriangle, path: '/quality?tab=rework' },
    { label: '消息中心', icon: MessageSquare, path: '/quality?tab=messages' },
  ],
  finance: [
    { label: '营收概览', icon: DollarSign, path: '/finance' },
    { label: '绩效报表', icon: TrendingUp, path: '/finance?tab=performance' },
    { label: '赔偿审批', icon: AlertTriangle, path: '/finance?tab=compensation' },
    { label: '消息中心', icon: MessageSquare, path: '/finance?tab=messages' },
  ],
}

const ROLE_ICONS: Record<Role, React.ElementType> = {
  customer: Package, designer: Palette, production: Monitor,
  quality: CheckSquare, finance: DollarSign,
}

export default function Layout() {
  const [collapsed, setCollapsed] = useState(false)
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()
  const location = useLocation()

  if (!user) return null

  const navItems = NAV_MAP[user.role] || []
  const RoleIcon = ROLE_ICONS[user.role]

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const isActive = (path: string) => {
    const basePath = path.split('?')[0]
    return location.pathname === basePath
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <aside className={`${collapsed ? 'w-16' : 'w-56'} bg-charcoal flex flex-col transition-all duration-300 shrink-0`}>
        <div className="h-14 flex items-center justify-between px-4 border-b border-charcoal-lighter/50">
          {!collapsed && (
            <h1 className="text-gold font-display text-lg font-bold truncate">Atelier</h1>
          )}
          <button onClick={() => setCollapsed(!collapsed)} className="text-ivory/60 hover:text-gold transition-colors">
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>

        <div className="flex-1 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon
            const active = isActive(item.path)
            return (
              <button
                key={item.label}
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center gap-3 px-4 py-2.5 transition-all duration-200 ${
                  active
                    ? 'bg-gold/10 text-gold border-r-2 border-gold'
                    : 'text-ivory/70 hover:bg-charcoal-lighter/30 hover:text-ivory'
                }`}
              >
                <Icon size={18} className="shrink-0" />
                {!collapsed && <span className="text-sm truncate">{item.label}</span>}
              </button>
            )
          })}
        </div>

        <div className="border-t border-charcoal-lighter/50 p-3">
          {!collapsed && (
            <div className="flex items-center gap-2 mb-2 px-1">
              <div className="w-8 h-8 rounded-full bg-gold/20 flex items-center justify-center">
                <RoleIcon size={14} className="text-gold" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-ivory text-xs font-medium truncate">{user.name}</p>
                <p className="text-charcoal-lighter text-[10px]">{ROLE_LABELS[user.role]}</p>
              </div>
            </div>
          )}
          <button onClick={handleLogout} className="w-full flex items-center gap-2 px-2 py-2 text-ivory/60 hover:text-danger transition-colors rounded-lg hover:bg-charcoal-lighter/30">
            <LogOut size={16} className="shrink-0" />
            {!collapsed && <span className="text-xs">退出登录</span>}
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-14 bg-charcoal flex items-center justify-between px-6 shrink-0">
          <div className="flex items-center gap-3">
            <h2 className="text-ivory font-display text-base">
              {navItems.find(i => isActive(i.path))?.label || '控制台'}
            </h2>
          </div>
          <div className="flex items-center gap-4">
            <NotificationCenter />
            <div className="w-px h-6 bg-charcoal-lighter/50" />
            <span className="text-ivory/70 text-sm">{user.name}</span>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6 bg-ivory">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
