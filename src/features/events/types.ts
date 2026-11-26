export type EventStatus = 'DRAFT' | 'PUBLISHED' | 'CANCELLED'

/**
 * JSON de RF04/RF05.
 * El catálogo NO devuelve cupos disponibles.
 */
export interface EventSummary {
  id: number
  title: string
  description: string
  startDate: string
  location: string
  category: string
  maxCapacity: number
  organizerId: number
  status: EventStatus
}

/** JSON real del detalle RF06. */
export interface EventDetailDto {
  id: number
  name: string
  description: string
  dateTime: string
  location: string
  category: string
  capacity: number
  currentEnrollments: number
  availableSeats: number
  status: EventStatus
  organizerId: number
  organizerName: string
}

/** Modelo normalizado utilizado por los componentes React. */
export interface EventDetails extends EventSummary {
  currentEnrollments: number
  availableSeats: number
  organizerName: string
}

export interface CreateEventPayload {
  title: string
  description: string
  startDate: string
  location: string
  category: string
  maxCapacity: number
}

export interface EventSearch {
  q: string
  category: string
  page: number
  size: number
}

export interface PageResponse<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
  last: boolean
  message: string | null
}