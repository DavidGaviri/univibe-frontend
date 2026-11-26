import { apiRequest } from '../../shared/api/apiClient'
import { toEventDetails } from './eventMapper'

import type {
  CreateEventPayload,
  EventDetailDto,
  EventDetails,
  EventSearch,
  EventSummary,
  PageResponse,
} from './types'

export interface EventCatalog {
  search(
    query: EventSearch,
    signal?: AbortSignal,
  ): Promise<PageResponse<EventSummary>>
}

export interface EventCreator {
  create(payload: CreateEventPayload): Promise<EventSummary>
}

export interface EventDetailReader {
  get(id: number, signal?: AbortSignal): Promise<EventDetails>
}

/** RF05. */
export const eventCatalog: EventCatalog = {
  search(query, signal) {
    const params = new URLSearchParams({
      page: String(query.page),
      size: String(query.size),
    })

    if (query.q.trim()) {
      params.set('q', query.q.trim())
    }

    if (query.category.trim()) {
      params.set('category', query.category.trim())
    }

    return apiRequest<PageResponse<EventSummary>>(
      `/events?${params}`,
      { signal },
    )
  },
}

/** RF04: el POST ya crea el evento publicado. */
export const eventCreator: EventCreator = {
  create(payload) {
    return apiRequest<EventSummary>('/events', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },
}

/** RF06. */
export const eventDetailReader: EventDetailReader = {
  async get(id, signal) {
    const dto = await apiRequest<EventDetailDto>(
      `/events/${id}`,
      { signal },
    )

    return toEventDetails(dto)
  },
}