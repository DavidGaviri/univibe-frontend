    import { navigate } from '../../../shared/navigation/navigation'
import { formatEventDate, STATUS_LABELS } from '../eventPresentation'
import type { EventSummary } from '../types'

/** Componente de presentación: no realiza peticiones. */
export function EventCard({ event }: { event: EventSummary }) {
  return (
    <article className="info-card event-card">
      <div className="event-badges">
        <span className="card-icon">{event.category}</span>
        <span className="muted">{STATUS_LABELS[event.status]}</span>
      </div>

      <h2>{event.title}</h2>
      <p className="event-excerpt">{event.description}</p>

      <dl className="event-meta">
        <div>
          <dt>Fecha y hora</dt>
          <dd>{formatEventDate(event.startDate)}</dd>
        </div>

        <div>
          <dt>Lugar</dt>
          <dd>{event.location}</dd>
        </div>

        <div>
          <dt>Capacidad máxima</dt>
          <dd>{event.maxCapacity} personas</dd>
        </div>
      </dl>

      <button
        className="button button-primary"
        onClick={() => navigate(`/events/${event.id}`)}
      >
        Ver detalle y cupos
      </button>
    </article>
  )
}