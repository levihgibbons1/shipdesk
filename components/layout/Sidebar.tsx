'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  LayoutDashboard,
  CheckSquare,
  FileText,
  Map,
  BarChart2,
  DollarSign,
  Rocket,
  Link2,
  LogOut,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

interface NavItem {
  href: string
  icon: React.ComponentType<{ size?: number }>
  label: string
}

const navItems: NavItem[] = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/tasks', icon: CheckSquare, label: 'Tasks' },
  { href: '/planning', icon: FileText, label: 'Planning' },
  { href: '/roadmap', icon: Map, label: 'Roadmap' },
  { href: '/analytics', icon: BarChart2, label: 'Analytics' },
  { href: '/revenue', icon: DollarSign, label: 'Revenue' },
  { href: '/deployments', icon: Rocket, label: 'Deployments' },
  { href: '/connections', icon: Link2, label: 'Connections' },
]

interface SidebarUser {
  email: string
  fullName: string | null
  avatarUrl: string | null
}

interface SidebarProps {
  user: SidebarUser
}

export default function Sidebar({ user }: SidebarProps): React.ReactElement {
  const pathname = usePathname()
  const router = useRouter()

  async function handleLogout(): Promise<void> {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/auth/login')
    router.refresh()
  }

  const initials = user.fullName
    ? user.fullName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : user.email[0].toUpperCase()

  const displayName = user.fullName ?? user.email.split('@')[0]

  return (
    <aside
      style={{
        width: '240px',
        minWidth: '240px',
        backgroundColor: '#111318',
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        position: 'sticky',
        top: 0,
        overflowY: 'auto',
      }}
    >
      {/* Wordmark */}
      <div
        style={{
          padding: '20px 16px 16px',
          display: 'flex',
          alignItems: 'center',
          gap: '9px',
        }}
      >
        <div
          style={{
            width: '26px',
            height: '26px',
            backgroundColor: '#3b82f6',
            borderRadius: '6px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
            <path d="M6.5 1.5L11.5 10H1.5L6.5 1.5Z" fill="white" />
          </svg>
        </div>
        <span
          style={{
            color: '#ffffff',
            fontWeight: 600,
            fontSize: '15px',
            letterSpacing: '-0.01em',
          }}
        >
          ShipDesk
        </span>
      </div>

      {/* Nav */}
      <nav
        style={{
          flex: 1,
          padding: '4px 8px',
          display: 'flex',
          flexDirection: 'column',
          gap: '1px',
        }}
      >
        {navItems.map(({ href, icon: Icon, label }) => {
          const isActive = pathname === href
          return (
            <Link
              key={href}
              href={href}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '7px 10px',
                borderRadius: '6px',
                textDecoration: 'none',
                fontSize: '13.5px',
                fontWeight: 500,
                color: isActive ? '#ffffff' : '#6b7280',
                backgroundColor: isActive ? '#1e293b' : 'transparent',
                borderLeft: isActive
                  ? '2px solid #3b82f6'
                  : '2px solid transparent',
                transition: 'background-color 0.15s, color 0.15s',
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  e.currentTarget.style.backgroundColor = '#1a1f2e'
                  e.currentTarget.style.color = '#cbd5e1'
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  e.currentTarget.style.backgroundColor = 'transparent'
                  e.currentTarget.style.color = '#6b7280'
                }
              }}
            >
              <Icon size={15} />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* User section */}
      <div
        style={{
          padding: '12px',
          borderTop: '1px solid #1f2937',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
        }}
      >
        {user.avatarUrl ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={user.avatarUrl}
            alt={displayName}
            style={{
              width: '30px',
              height: '30px',
              borderRadius: '50%',
              objectFit: 'cover',
              flexShrink: 0,
            }}
          />
        ) : (
          <div
            style={{
              width: '30px',
              height: '30px',
              borderRadius: '50%',
              backgroundColor: '#1e293b',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              fontSize: '11px',
              fontWeight: 600,
              color: '#94a3b8',
            }}
          >
            {initials}
          </div>
        )}

        <div style={{ flex: 1, minWidth: 0 }}>
          <p
            style={{
              color: '#e2e8f0',
              fontSize: '13px',
              fontWeight: 500,
              margin: 0,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {displayName}
          </p>
          <p
            style={{
              color: '#6b7280',
              fontSize: '11px',
              margin: 0,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {user.email}
          </p>
        </div>

        <button
          onClick={handleLogout}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: '#6b7280',
            padding: '5px',
            borderRadius: '4px',
            display: 'flex',
            alignItems: 'center',
            flexShrink: 0,
            transition: 'color 0.15s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = '#e2e8f0'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = '#6b7280'
          }}
          title="Sign out"
        >
          <LogOut size={14} />
        </button>
      </div>
    </aside>
  )
}
