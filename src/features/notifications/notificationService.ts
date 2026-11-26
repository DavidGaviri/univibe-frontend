import { apiRequest } from '../../shared/api/apiClient'

export type NotificationType = 'NEW_EVENT' | 'UPDATED' | 'CANCELLED' | 'REMINDER'
export interface NotificationItem {
  id: number
  eventId: number
  type: NotificationType
  title: string
  message: string
  createdAt: string
  read: boolean
}

export const NOTIFICATIONS_CHANGED = 'univibe:notifications-changed'

export const notificationService = {
  list(signal?: AbortSignal) {
    return apiRequest<NotificationItem[]>('/notifications', { signal })
  },
  async refresh(signal?: AbortSignal) {
    // POST explicito: genera recordatorios antes de consultar la bandeja.
    await apiRequest<void>('/notifications/reminders', { method: 'POST', signal })
    return this.list(signal)
  },
  async markRead(id: number) {
    await apiRequest<void>(`/notifications/${id}/read`, { method: 'PATCH' })
    window.dispatchEvent(new Event(NOTIFICATIONS_CHANGED))
  },
}
