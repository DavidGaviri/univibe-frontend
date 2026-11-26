import { apiRequest } from '../../shared/api/apiClient'
import { toEventDetails } from '../events/eventMapper'
import type { EventDetailDto, EventDetails } from '../events/types'

interface EnrollmentDto {
  enrollmentId: number
  userId: number
  event: EventDetailDto
  enrolledAt: string
}

export interface Enrollment {
  enrollmentId: number
  userId: number
  event: EventDetails
  enrolledAt: string
}

export interface EnrollmentCreator {
  enroll(eventId: number): Promise<Enrollment>
}

export interface MyEnrollmentsReader {
  list(signal?: AbortSignal): Promise<Enrollment[]>
}

function toEnrollment(dto: EnrollmentDto): Enrollment {
  return {
    ...dto,
    event: toEventDetails(dto.event),
  }
}

export const enrollmentCreator: EnrollmentCreator = {
  async enroll(eventId) {
    // Sin userId ni body: el backend identifica al estudiante por la sesión.
    const dto = await apiRequest<EnrollmentDto>(
      `/enrollments/events/${eventId}`,
      { method: 'POST' },
    )

    return toEnrollment(dto)
  },
}

export const myEnrollmentsReader: MyEnrollmentsReader = {
  async list(signal) {
    const result = await apiRequest<EnrollmentDto[]>(
      '/enrollments/my-enrollments',
      { signal },
    )

    return result.map(toEnrollment)
  },
}