import type { EventDetailDto, EventDetails } from './types'

/**
 * Adapta RF06 al modelo de la UI.
 * No consulta la API ni contiene reglas de inscripción.
 */
export function toEventDetails(dto: EventDetailDto): EventDetails {
  return {
    id: dto.id,
    title: dto.name,
    description: dto.description,
    startDate: dto.dateTime,
    location: dto.location,
    category: dto.category,
    maxCapacity: dto.capacity,
    currentEnrollments: dto.currentEnrollments,
    availableSeats: dto.availableSeats,
    organizerId: dto.organizerId,
    organizerName: dto.organizerName,
    status: dto.status,
  }
}