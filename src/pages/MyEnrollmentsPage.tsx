import { useCallback } from 'react'

import {
  myEnrollmentsReader,
  type MyEnrollmentsReader,
} from '../features/enrollments/enrollmentService'

import {
  formatEventDate,
  hasStarted,
  STATUS_LABELS,
} from '../features/events/eventPresentation'

import { AppShell } from '../shared/components/AppShell'
import { RequestState } from '../shared/components/RequestState'
import { useRemoteData } from '../shared/hooks/useRemoteData'
import { navigate } from '../shared/navigation/navigation'

export function MyEnrollmentsPage({
  service = myEnrollmentsReader,
}: {
  service?: MyEnrollmentsReader
}) {
  const load = useCallback(
    (signal: AbortSignal) => service.list(signal),
    [service],
  )

  const result = useRemoteData(load)

  return (
    <AppShell
      title="Mis inscripciones"
      subtitle="RF07: historial del estudiante que tiene la sesión iniciada."
    >
      <div className="toolbar">
        <button
          className="button button-primary"
          onClick={() => navigate('/events')}
        >
          Buscar eventos
        </button>

        <button
          className="button button-ghost"
          onClick={result.reload}
          disabled={result.loading}
        >
          Actualizar
        </button>
      </div>

      <RequestState
        loading={result.loading}
        error={result.error}
        onRetry={result.reload}
      />

      {!result.loading && !result.error && result.data && (
        result.data.length === 0 ? (
          <p className="info-card">
            Todavía no tienes inscripciones.
            Busca un evento para comenzar.
          </p>
        ) : (
          <section className="event-grid">
            {result.data.map(item => {
              const event = item.event
              const past = hasStarted(event.startDate)

              return (
                <article
                  className="info-card"
                  key={item.enrollmentId}
                >
                  <span className="card-icon">
                    Inscripción #{item.enrollmentId}
                  </span>

                  <h2>{event.title}</h2>

                  <p>
                    {event.category} · {STATUS_LABELS[event.status]}
                    {past ? ' · Fecha transcurrida' : ''}
                  </p>

                  <dl className="event-meta">
                    <div>
                      <dt>Fecha del evento</dt>
                      <dd>{formatEventDate(event.startDate)}</dd>
                    </div>

                    <div>
                      <dt>Lugar</dt>
                      <dd>{event.location}</dd>
                    </div>

                    <div>
                      <dt>Organizador</dt>
                      <dd>{event.organizerName}</dd>
                    </div>

                    <div>
                      <dt>Te inscribiste</dt>
                      <dd>{formatEventDate(item.enrolledAt)}</dd>
                    </div>
                  </dl>

                  {event.status === 'PUBLISHED' && !past ? (
                    <button
                      className="button button-secondary"
                      onClick={() => navigate(`/events/${event.id}`)}
                    >
                      Ver detalle
                    </button>
                  ) : (
                    <p className="muted">
                      Este registro se conserva como historial.
                      El evento ya no está disponible.
                    </p>
                  )}
                </article>
              )
            })}
          </section>
        )
      )}
    </AppShell>
  )
}