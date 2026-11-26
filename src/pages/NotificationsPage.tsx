import { useCallback, useEffect, useRef, useState } from 'react'
import { notificationService } from '../features/notifications/notificationService'
import { formatEventDate } from '../features/events/eventPresentation'
import { AppShell } from '../shared/components/AppShell'
import { RequestState } from '../shared/components/RequestState'
import { useRemoteData } from '../shared/hooks/useRemoteData'
import { errorMessage } from '../shared/api/apiClient'

export function NotificationsPage() {
  const load = useCallback((signal: AbortSignal) => notificationService.refresh(signal), [])
  const result = useRemoteData(load)
  const [busy, setBusy] = useState<number | null>(null)
  const lock = useRef(false)
  const [error, setError] = useState('')
  useEffect(() => {
    const timer = window.setInterval(result.reload, 60000)
    window.addEventListener('focus', result.reload)
    return () => { window.clearInterval(timer); window.removeEventListener('focus', result.reload) }
  }, [result.reload])
  async function markRead(id: number) {
    if (lock.current) return
    lock.current = true; setBusy(id); setError('')
    try {
      await notificationService.markRead(id)
      result.reload()
    } catch (failure) { setError(errorMessage(failure)) }
    finally { lock.current = false; setBusy(null) }
  }
  return <AppShell title="Notificaciones" subtitle="HU10: avisos internos y recordatorios de tus actividades.">
    <div className="toolbar"><button className="button button-secondary" onClick={result.reload} disabled={result.loading}>Actualizar</button></div>
    {error && <p className="alert alert-error" role="alert">{error}</p>}
    <RequestState loading={result.loading} error={result.error} onRetry={result.reload} />
    {!result.loading && !result.error && result.data && (result.data.length === 0 ?
      <p className="info-card">No tienes notificaciones.</p> :
      <section className="notification-list">{result.data.map(item => <article className={`info-card notification-item ${item.read ? '' : 'notification-unread'}`} key={item.id}>
        <div><span className="muted">{formatEventDate(item.createdAt)} · {item.read ? 'Leída' : 'Sin leer'}</span>
          <h2>{item.title}</h2><p>{item.message}</p></div>
        {!item.read && <button className="button button-secondary" onClick={() => void markRead(item.id)} disabled={busy !== null}>{busy === item.id ? 'Guardando...' : 'Marcar como leída'}</button>}
      </article>)}</section>)}
  </AppShell>
}
