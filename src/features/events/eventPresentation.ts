import type { EventSearch, EventStatus } from './types'

export const CATEGORY_SUGGESTIONS = [
  'Academica',
  'Cultural',
  'Deportiva',
  'Social',
  'General',
]

export const STATUS_LABELS: Record<EventStatus, string> = {
  DRAFT: 'Borrador',
  PUBLISHED: 'Publicado',
  CANCELLED: 'Cancelado',
}

export function formatEventDate(value: string): string {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return 'Fecha no válida'
  }

  return new Intl.DateTimeFormat('es-CO', {
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(date)
}

export function hasStarted(value: string): boolean {
  return new Date(value).getTime() <= Date.now()
}

/** Valor local para un input datetime-local, sin conversión a UTC. */
export function localDateTimeInput(): string {
  const date = new Date()
  const two = (value: number) => String(value).padStart(2, '0')

  return (
    `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}` +
    `T${two(date.getHours())}:${two(date.getMinutes())}`
  )
}

export function readEventSearch(search: string): EventSearch {
  const params = new URLSearchParams(search)
  const page = Number(params.get('page') ?? 0)
  const size = Number(params.get('size') ?? 10)

  return {
    q: (params.get('q') ?? '').slice(0, 100),
    category: (params.get('category') ?? '').slice(0, 60),
    page:
      Number.isInteger(page) && page >= 0 && page <= 2147483647
        ? page
        : 0,
    size: [10, 20, 50].includes(size) ? size : 10,
  }
}

export function eventSearchPath(query: EventSearch): string {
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

  return `/events?${params}`
}