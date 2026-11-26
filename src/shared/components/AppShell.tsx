import { useState, type ReactNode } from 'react'
import { useAuth } from '../../features/auth/AuthContext'
import { errorMessage } from '../api/apiClient'
import { NotificationBell } from '../../features/notifications/NotificationBell'

import {
  homePathForRole,
  navigate,
  useLocationPath,
} from '../navigation/navigation'

interface Props {
  title: string
  subtitle: string
  children: ReactNode
}

export function AppShell({ title, subtitle, children }: Props) {
  const { user, logout } = useAuth()
  const location = useLocationPath()
  const [error, setError] = useState('')
  const [leaving, setLeaving] = useState(false)

  if (!user) return null

  const links = [
    { path: homePathForRole(user.role), label: 'Mi panel' },
    { path: '/events', label: 'Eventos' },

    ...(user.role !== 'STUDENT'
      ? [{ path: '/events/new', label: 'Crear evento' }]
      : []),

    ...(user.role === 'ORGANIZER'
      ? [{ path: '/organizer/events', label: 'Mis eventos' }]
      : []),

    ...(user.role === 'STUDENT'
      ? [{ path: '/my-enrollments', label: 'Mis inscripciones' }]
      : []),

    ...(user.role === 'ADMIN'
      ? [{ path: '/admin/users', label: 'Usuarios y roles' }]
      : []),
  ]

  const handleLogout = async () => {
    setLeaving(true)
    setError('')

    try {
      await logout()
      navigate('/login', true)
    } catch (failure) {
      setError(errorMessage(failure))
    } finally {
      setLeaving(false)
    }
  }

  return (
    <div className="app-background">
      <header className="topbar">
        <button
          className="brand-button"
          onClick={() => navigate('/')}
          aria-label="Inicio de UniVibe"
        >
          <span className="brand-mark">U</span>
          <span>UniVibe</span>
        </button>

        <div className="topbar-user">
          <div>
            <strong>{user.name}</strong>
            <span>{user.email}</span>
          </div>

          <button
            className="button button-ghost"
            onClick={handleLogout}
            disabled={leaving}
          >
            {leaving ? 'Saliendo...' : 'Cerrar sesión'}
          </button>
        </div>
      </header>

      <nav className="app-nav" aria-label="Navegación principal">
        <NotificationBell key={user.id} userId={user.id} />
        {links.map(link => (
          <button
            key={link.path}
            className="button button-ghost"
            aria-current={
              location.split('?')[0] === link.path ? 'page' : undefined
            }
            onClick={() => navigate(link.path)}
          >
            {link.label}
          </button>
        ))}
      </nav>

      <main className="page-container">
        <div className="page-heading">
          <p className="eyebrow">UniVibe · Sprint 3</p>
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        {children}
      </main>
    </div>
  )
}