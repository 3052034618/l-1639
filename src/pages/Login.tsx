import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'
import type { Role } from '@/types'
import { ROLE_LABELS } from '@/types'
import { User, Palette, Factory, ShieldCheck, DollarSign, Eye, EyeOff } from 'lucide-react'

const ROLE_CARDS: { role: Role; icon: React.ElementType; desc: string }[] = [
  { role: 'customer', icon: User, desc: '提交需求，追踪订单' },
  { role: 'designer', icon: Palette, desc: '设计方案，管理项目' },
  { role: 'production', icon: Factory, desc: '排产管理，进度追踪' },
  { role: 'quality', icon: ShieldCheck, desc: '质量检查，把控品质' },
  { role: 'finance', icon: DollarSign, desc: '营收分析，财务管理' },
]

export default function Login() {
  const [isRegister, setIsRegister] = useState(false)
  const [selectedRole, setSelectedRole] = useState<Role>('customer')
  const [showPassword, setShowPassword] = useState(false)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const { login, register } = useAuthStore()
  const navigate = useNavigate()

  const ROLE_HOME: Record<string, string> = {
    customer: '/customer',
    designer: '/designer',
    production: '/production',
    quality: '/quality',
    finance: '/finance',
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      if (isRegister) {
        await register(name, phone, email, password, selectedRole)
      } else {
        await login(phone, password)
      }
      const user = useAuthStore.getState().user
      navigate(user ? ROLE_HOME[user.role] || '/customer' : '/')
    } catch (err: any) {
      setError(err.message || '操作失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-charcoal flex items-center justify-center relative overflow-hidden">
      <div className="absolute inset-0 opacity-30">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-gold/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-emerald/15 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      </div>

      <div className="relative z-10 w-full max-w-md px-6">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-display text-gold font-bold mb-2">Atelier</h1>
          <p className="text-ivory/60 text-sm">定制家具设计平台</p>
        </div>

        <div className="glass rounded-2xl p-8">
          <div className="flex mb-6 bg-charcoal/50 rounded-lg p-1">
            <button
              onClick={() => { setIsRegister(false); setError('') }}
              className={`flex-1 py-2 text-sm font-semibold rounded-md transition-all ${
                !isRegister ? 'bg-gold text-charcoal' : 'text-ivory/60 hover:text-ivory'
              }`}
            >
              登录
            </button>
            <button
              onClick={() => { setIsRegister(true); setError('') }}
              className={`flex-1 py-2 text-sm font-semibold rounded-md transition-all ${
                isRegister ? 'bg-gold text-charcoal' : 'text-ivory/60 hover:text-ivory'
              }`}
            >
              注册
            </button>
          </div>

          {isRegister && (
            <div className="mb-5">
              <label className="text-ivory/70 text-xs mb-2 block">选择角色</label>
              <div className="grid grid-cols-5 gap-2">
                {ROLE_CARDS.map(({ role, icon: Icon, desc }) => (
                  <button
                    key={role}
                    onClick={() => setSelectedRole(role)}
                    className={`flex flex-col items-center p-2 rounded-xl transition-all border ${
                      selectedRole === role
                        ? 'border-gold bg-gold/10 text-gold'
                        : 'border-charcoal-lighter/50 text-ivory/50 hover:border-ivory/30'
                    }`}
                  >
                    <Icon size={18} className="mb-1" />
                    <span className="text-[9px] text-center leading-tight">{ROLE_LABELS[role]}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <div>
                <input
                  type="text" placeholder="姓名" value={name} onChange={e => setName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg bg-charcoal-light/80 border border-charcoal-lighter/50 text-ivory placeholder-ivory/30 focus:outline-none focus:ring-2 focus:ring-gold/50 focus:border-gold transition-all"
                  required
                />
              </div>
            )}
            <div>
              <input
                type="tel" placeholder="手机号" value={phone} onChange={e => setPhone(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg bg-charcoal-light/80 border border-charcoal-lighter/50 text-ivory placeholder-ivory/30 focus:outline-none focus:ring-2 focus:ring-gold/50 focus:border-gold transition-all"
                required
              />
            </div>
            {isRegister && (
              <div>
                <input
                  type="email" placeholder="邮箱" value={email} onChange={e => setEmail(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg bg-charcoal-light/80 border border-charcoal-lighter/50 text-ivory placeholder-ivory/30 focus:outline-none focus:ring-2 focus:ring-gold/50 focus:border-gold transition-all"
                  required
                />
              </div>
            )}
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'} placeholder="密码" value={password} onChange={e => setPassword(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg bg-charcoal-light/80 border border-charcoal-lighter/50 text-ivory placeholder-ivory/30 focus:outline-none focus:ring-2 focus:ring-gold/50 focus:border-gold transition-all pr-10"
                required
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-ivory/40 hover:text-ivory/70">
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            {error && (
              <p className="text-danger text-xs text-center">{error}</p>
            )}

            <button
              type="submit" disabled={loading}
              className="w-full btn-gold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? '请稍候...' : isRegister ? '注册' : '登录'}
            </button>
          </form>
        </div>

        <p className="text-center text-ivory/30 text-xs mt-6">Atelier &copy; 2026 定制家具设计平台</p>
      </div>
    </div>
  )
}
