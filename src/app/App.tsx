import { useEffect, type ReactNode } from 'react'
import { useAuth } from '../features/auth/AuthContext'
import type { Role } from '../features/auth/types'

import { DashboardPage } from '../pages/DashboardPage'
import { EventsPage } from '../pages/EventsPage'
import { CreateEventPage } from '../pages/CreateEventPage'
import { EventDetailPage } from '../pages/EventDetailPage'
import { MyEnrollmentsPage } from '../pages/MyEnrollmentsPage'
import { OrganizerEventsPage } from '../pages/OrganizerEventsPage'
import { EditEventPage } from '../pages/EditEventPage'
import { EventParticipantsPage } from '../pages/EventParticipantsPage'
import { NotificationsPage } from '../pages/NotificationsPage'

import { ForbiddenPage } from '../pages/ForbiddenPage'
import { LoginPage } from '../pages/LoginPage'
import { NotFoundPage } from '../pages/NotFoundPage'
import { RegisterPage } from '../pages/RegisterPage'
import { UserManagementPage } from '../pages/UserManagementPage'

import {
  homePathForRole,
  navigate,
  useLocationPath,
} from '../shared/navigation/navigation'

// No realizar cambios de navegación durante el render.
function Redirect({ to }: { to: string }) {
  useEffect(() => {
    navigate(to, true)
  }, [to])

  return (
    <p className="empty-state" role="status">
      Redirigiendo...
    </p>
  )
}

function ProtectedView({
  allowedRoles,
  children,
}: {
  allowedRoles: Role[]
  children: ReactNode
}) {
  const { user } = useAuth()

  if (!user) {
    return <Redirect to="/login" />
  }

  if (!allowedRoles.includes(user.role)) {
    return <ForbiddenPage />
  }

  return <>{children}</>
}

const ALL: Role[] = ['STUDENT', 'ORGANIZER', 'ADMIN']

export function App() {
  const { user, loading } = useAuth()
  const location = useLocationPath()

  const url = new URL(location, window.location.origin)
  const path = url.pathname

  // Reinicia el estado de una pantalla al cambiar ruta, usuario o rol.
  const key = `${location}:${user?.id ?? 'guest'}:${user?.role ?? ''}`

  if (loading) {
    return (
      <main className="center-page">
        <p role="status">Cargando UniVibe...</p>
      </main>
    )
  }

  if (path === '/') {
    return (
      <Redirect
        to={user ? homePathForRole(user.role) : '/login'}
      />
    )
  }

  if (path === '/login' || path === '/register') {
    if (user) {
      return <Redirect to={homePathForRole(user.role)} />
    }

    return path === '/login' ? <LoginPage /> : <RegisterPage />
  }

  const protect = (roles: Role[], page: ReactNode) => (
    <ProtectedView key={key} allowedRoles={roles}>
      {page}
    </ProtectedView>
  )

  // Sprint 1.
  if (path === '/student') {
    return protect(['STUDENT'], <DashboardPage />)
  }

  if (path === '/organizer') {
    return protect(['ORGANIZER'], <DashboardPage />)
  }

  if (path === '/admin') {
    return protect(['ADMIN'], <DashboardPage />)
  }

  if (path === '/admin/users') {
    return protect(['ADMIN'], <UserManagementPage />)
  }

  // Sprint 2.
  if (path === '/events') {
    return protect(ALL, <EventsPage search={url.search} />)
  }

  if (path === '/events/new') {
    return protect(['ORGANIZER', 'ADMIN'], <CreateEventPage />)
  }

  if (path === '/my-enrollments') {
    return protect(['STUDENT'], <MyEnrollmentsPage />)
  }

  // Sprint 3: el backend tambien verifica permisos y propiedad del evento.
  if (path === '/organizer/events') {
    return protect(['ORGANIZER'], <OrganizerEventsPage updated={url.searchParams.get('updated') === '1'} />)
  }
  if (path === '/notifications') {
    return protect(ALL, <NotificationsPage />)
  }
  const organizerMatch = path.match(/^\/organizer\/events\/(\d+)\/(edit|participants)$/)
  if (organizerMatch) {
    const id = Number(organizerMatch[1])
    if (Number.isSafeInteger(id) && id > 0) {
      return protect(['ORGANIZER'], organizerMatch[2] === 'edit' ? <EditEventPage id={id} /> : <EventParticipantsPage id={id} />)
    }
  }

  const match = path.match(/^\/events\/(\d+)$/)

  if (match) {
    const id = Number(match[1])

    if (Number.isSafeInteger(id) && id > 0) {
      return protect(
        ALL,
        <EventDetailPage
          id={id}
          created={url.searchParams.get('created') === '1'}
        />,
      )
    }
  }

  if (path === '/forbidden') {
    return <ForbiddenPage />
  }

  return <NotFoundPage />
}