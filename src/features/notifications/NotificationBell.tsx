import { useEffect, useState } from 'react'
import { navigate } from '../../shared/navigation/navigation'
import { notificationService, NOTIFICATIONS_CHANGED } from './notificationService'

/** HU10: consulta al entrar, recuperar foco y cada minuto mientras la sesion este abierta. */
export function NotificationBell({ userId }: { userId: number }) {
  const [unread, setUnread] = useState<number | null>(null)
  useEffect(() => {
    const controller = new AbortController()
    let busy = false
    let pending = false
    const refresh = async () => {
      if (busy) { pending = true; return }
      if (controller.signal.aborted) return
      busy = true
      try {
        const items = await notificationService.refresh(controller.signal)
        if (!controller.signal.aborted) setUnread(items.filter(item => !item.read).length)
      } catch {
        if (!controller.signal.aborted) setUnread(null)
      } finally {
        busy = false
        if (pending) { pending = false; void refresh() }
      }
    }
    setUnread(null)
    void refresh()
    const timer = window.setInterval(() => void refresh(), 60000)
    const onChange = () => { void refresh() }
    window.addEventListener('focus', onChange)
    window.addEventListener(NOTIFICATIONS_CHANGED, onChange)
    return () => {
      controller.abort()
      window.clearInterval(timer)
      window.removeEventListener('focus', onChange)
      window.removeEventListener(NOTIFICATIONS_CHANGED, onChange)
    }
  }, [userId])

  return <button className="button button-ghost notification-bell" onClick={() => navigate('/notifications')}
    aria-label={unread === null ? 'Notificaciones' : `Notificaciones: ${unread} sin leer`}>
    <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
    </svg>
    <span>Notificaciones</span>{unread !== null && unread > 0 && <span className="notification-count">{unread}</span>}
  </button>
}
