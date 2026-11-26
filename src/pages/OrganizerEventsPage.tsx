import { useCallback, useRef, useState } from 'react'
import { organizerService } from '../features/organizer/organizerService'
import { formatEventDate, hasStarted, STATUS_LABELS } from '../features/events/eventPresentation'
import { AppShell } from '../shared/components/AppShell'
import { RequestState } from '../shared/components/RequestState'
import { useRemoteData } from '../shared/hooks/useRemoteData'
import { errorMessage } from '../shared/api/apiClient'
import { navigate } from '../shared/navigation/navigation'
import type { EventSummary } from '../features/events/types'

export function OrganizerEventsPage({ updated = false }: { updated?: boolean }) {
  const load = useCallback((signal: AbortSignal) => organizerService.list(signal), [])
  const result = useRemoteData(load)
  const [busy, setBusy] = useState<number | null>(null)
  const lock = useRef(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState(updated ? 'Evento actualizado correctamente.' : '')

  async function cancel(event: EventSummary) {
    if (lock.current || !window.confirm(`¿Cancelar «${event.title}»? Se conservará el historial y se avisará a los inscritos.`)) return
    lock.current = true
    setBusy(event.id); setError(''); setMessage('')
    try {
      await organizerService.cancel(event.id)
      setMessage('Evento cancelado. Se conservan el registro y las inscripciones.')
      result.reload()
    } catch (failure) { setError(errorMessage(failure)) }
    finally { lock.current = false; setBusy(null) }
  }

  return <AppShell title="Mis eventos" subtitle="HU08 y HU09: administra tus publicaciones y consulta sus participantes.">
    <div className="toolbar">
      <button className="button button-primary" onClick={() => navigate('/events/new')}>Crear evento</button>
      <button className="button button-ghost" onClick={result.reload} disabled={result.loading || busy !== null}>Actualizar</button>
    </div>
    {message && <p className="alert alert-success" role="status">{message}</p>}
    {error && <p className="alert alert-error" role="alert">{error}</p>}
    <RequestState loading={result.loading} error={result.error} onRetry={result.reload} />
    {!result.loading && !result.error && result.data && (result.data.length === 0 ?
      <p className="info-card">Todavía no has publicado eventos.</p> :
      <section className="event-grid">{result.data.map(event => {
        const active = event.status === 'PUBLISHED' && !hasStarted(event.startDate)
        return <article className="info-card event-card" key={event.id}>
          <span className={`event-status event-status-${event.status.toLowerCase()}`}>{STATUS_LABELS[event.status]}</span>
          <h2>{event.title}</h2><p>{event.category} · {formatEventDate(event.startDate)}</p>
          <p>{event.location} · Capacidad: {event.maxCapacity}</p>
          {!active && <p className="muted">El registro se conserva como historial.</p>}
          <div className="actions">
            <button className="button button-secondary" onClick={() => navigate(`/organizer/events/${event.id}/participants`)}>Participantes</button>
            {active && <>
              <button className="button button-secondary" disabled={busy !== null} onClick={() => navigate(`/organizer/events/${event.id}/edit`)}>Editar</button>
              <button className="button button-danger" disabled={busy !== null} onClick={() => void cancel(event)}>{busy === event.id ? 'Cancelando...' : 'Cancelar evento'}</button>
            </>}
          </div>
        </article>
      })}</section>)}
  </AppShell>
}
