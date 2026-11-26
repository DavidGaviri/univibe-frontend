import { apiRequest } from '../../shared/api/apiClient'
import type { CreateEventPayload, EventSummary } from '../events/types'

export interface Participant {
  enrollmentId: number
  studentId: number
  name: string
  email: string
  enrolledAt: string
}

// HU08/HU09: usa el cliente HTTP existente, con la cookie de sesion.
const base = '/organizer/events'
export const organizerService = {
  list(signal?: AbortSignal) {
    return apiRequest<EventSummary[]>(base, { signal })
  },
  get(id: number, signal?: AbortSignal) {
    return apiRequest<EventSummary>(`${base}/${id}`, { signal })
  },
  edit(id: number, payload: CreateEventPayload) {
    return apiRequest<EventSummary>(`${base}/${id}`, { method: 'PUT', body: JSON.stringify(payload) })
  },
  cancel(id: number) {
    return apiRequest<EventSummary>(`${base}/${id}/cancel`, { method: 'PATCH' })
  },
  participants(id: number, signal?: AbortSignal) {
    return apiRequest<Participant[]>(`${base}/${id}/participants`, { signal })
  },
}
