import { useCallback, useRef, useState } from 'react'
import { useAuth } from '../features/auth/AuthContext'

import {
  eventDetailReader,
  type EventDetailReader,
} from '../features/events/eventService'

import {
  formatEventDate,
  hasStarted,
  STATUS_LABELS,
} from '../features/events/eventPresentation'

import {
  enrollmentCreator,
  myEnrollmentsReader,
  type EnrollmentCreator,
  type MyEnrollmentsReader,
} from '../features/enrollments/enrollmentService'

import { errorMessage } from '../shared/api/apiClient'
import { AppShell } from '../shared/components/AppShell'
import { RequestState } from '../shared/components/RequestState'
import { useRemoteData } from '../shared/hooks/useRemoteData'
import { navigate } from '../shared/navigation/navigation'

interface Props {
  id: number
  created?: boolean
  details?: EventDetailReader
  registration?: EnrollmentCreator
  history?: MyEnrollmentsReader
}

export function EventDetailPage({
  id,
  created,
  details = eventDetailReader,
  registration = enrollmentCreator,
  history = myEnrollmentsReader,
}: Props) {
  const { user } = useAuth()
  const isStudent = user?.role === 'STUDENT'

  const load = useCallback(
    (signal: AbortSignal) => details.get(id, signal),
    [details, id],
  )

  const loadMine = useCallback(
    (signal: AbortSignal) =>
      isStudent ? history.list(signal) : Promise.resolve([]),
    [history, isStudent],
  )

  const result = useRemoteData(load)
  const mine = useRemoteData(loadMine)

  const [submitting, setSubmitting] = useState(false)
  const [registered, setRegistered] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const locked = useRef(false)
  const event = result.data

  const alreadyEnrolled =
    registered ||
    Boolean(mine.data?.some(item => item.event.id === id))

  const enroll = async () => {
    if (locked.current || alreadyEnrolled) return

    locked.current = true
    setSubmitting(true)
    setError('')
    setSuccess('')

    try {
      const saved = await registration.enroll(id)

      // Cupos confirmados por el servidor, no calculados en el cliente.
      result.setData(saved.event)
      setRegistered(true)
      setSuccess('Inscripción realizada correctamente.')
      mine.reload()
    } catch (failure) {
      // Incluye lleno, duplicado, cancelado, vencido o conflicto.
      setError(errorMessage(failure))
      result.reload()
      mine.reload()
    } finally {
      locked.current = false
      setSubmitting(false)
    }
  }

  return (
    <AppShell
      title={event?.title ?? 'Detalle del evento'}
      subtitle="RF06 / RF07: información, cupos e inscripción."
    >
      <div className="toolbar">
        <button
          className="button button-ghost"
          onClick={() => navigate('/events')}
        >
          Volver a eventos
        </button>

        <button
          className="button button-secondary"
          disabled={submitting || result.loading}
          onClick={() => {
            result.reload()
            mine.reload()
          }}
        >
          Actualizar cupos
        </button>
      </div>

      {created && (
        <p className="alert alert-success" role="status">
          Evento creado y publicado correctamente.
        </p>
      )}

      {success && (
        <p className="alert alert-success" role="status">
          {success}
        </p>
      )}

      {error && (
        <p className="alert alert-error" role="alert">
          {error}
        </p>
      )}

      <RequestState
        loading={result.loading}
        error={result.error}
        onRetry={result.reload}
      />

      {!result.loading && !result.error && event && (
        <article className="info-card">
          <div className="event-badges">
            <span className="card-icon">{event.category}</span>
            <span>{STATUS_LABELS[event.status]}</span>
          </div>

          <p className="event-description">{event.description}</p>

          <dl className="detail-grid">
            <div>
              <dt>Fecha y hora</dt>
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
              <dt>Capacidad máxima</dt>
              <dd>{event.maxCapacity}</dd>
            </div>

            <div>
              <dt>Inscritos</dt>
              <dd>{event.currentEnrollments}</dd>
            </div>

            <div>
              <dt>Cupos disponibles</dt>
              <dd className="seat-number">{event.availableSeats}</dd>
            </div>
          </dl>

          {isStudent ? (
            <>
              <RequestState
                loading={mine.loading}
                error={mine.error}
                onRetry={mine.reload}
              />

              {alreadyEnrolled ? (
                <div className="actions">
                  <span>Ya estás inscrito.</span>

                  <button
                    className="button button-secondary"
                    onClick={() => navigate('/my-enrollments')}
                  >
                    Ver mis inscripciones
                  </button>
                </div>
              ) : (
                <button
                  className="button button-primary"
                  onClick={enroll}
                  disabled={
                    submitting ||
                    mine.loading ||
                    Boolean(mine.error) ||
                    event.availableSeats <= 0 ||
                    event.status !== 'PUBLISHED' ||
                    hasStarted(event.startDate)
                  }
                >
                  {submitting
                    ? 'Inscribiendo...'
                    : event.availableSeats <= 0
                      ? 'Sin cupos'
                      : 'Inscribirme'}
                </button>
              )}

              <p className="muted">
                La disponibilidad definitiva se verifica en el servidor
                al inscribirte.
              </p>
            </>
          ) : (
            <p className="muted">
              La inscripción está habilitada únicamente para estudiantes.
            </p>
          )}
        </article>
      )}
    </AppShell>
  )
}