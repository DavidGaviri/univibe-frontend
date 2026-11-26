import { useAuth } from '../features/auth/AuthContext'
import { AppShell } from '../shared/components/AppShell'
import { navigate } from '../shared/navigation/navigation'

/** Panel compuesto según el rol, sin duplicar tres pantallas similares. */
export function DashboardPage() {
  const { user } = useAuth()

  if (!user) return null

  const label = {
    STUDENT: 'Estudiante',
    ORGANIZER: 'Organizador',
    ADMIN: 'Administración',
  }[user.role]

  const cards = [
    {
      code: 'RF05 / RF06',
      title: 'Explorar eventos',
      text: 'Busca por texto o categoría y consulta los detalles.',
      path: '/events',
    },

    ...(user.role !== 'STUDENT'
      ? [{
          code: 'RF04',
          title: 'Crear y publicar',
          text: 'Publica una actividad con fecha, lugar, categoría y cupos.',
          path: '/events/new',
        }]
      : [{
          code: 'RF07',
          title: 'Mis inscripciones',
          text: 'Consulta las actividades a las que te has inscrito.',
          path: '/my-enrollments',
        }]),

    ...(user.role === 'ORGANIZER' ? [{
      code: 'RF08 / RF09', title: 'Mis eventos',
      text: 'Edita o cancela tus publicaciones y consulta sus participantes.', path: '/organizer/events',
    }] : []),
    { code: 'RF10', title: 'Notificaciones', text: 'Consulta avisos y recordatorios de eventos.', path: '/notifications' },

    ...(user.role === 'ADMIN'
      ? [{
          code: 'RF03',
          title: 'Usuarios y roles',
          text: 'Consulta usuarios y administra sus permisos.',
          path: '/admin/users',
        }]
      : []),
  ]

  return (
    <AppShell
      title={`Panel de ${label}`}
      subtitle={`Hola, ${user.name}. Estas son las funciones disponibles para tu rol.`}
    >
      <section className="dashboard-grid">
        {cards.map(card => (
          <article className="info-card" key={card.path}>
            <span className="card-icon">{card.code}</span>
            <h2>{card.title}</h2>
            <p>{card.text}</p>

            <button
              className="button button-primary"
              onClick={() => navigate(card.path)}
            >
              Abrir
            </button>
          </article>
        ))}
      </section>
    </AppShell>
  )
}