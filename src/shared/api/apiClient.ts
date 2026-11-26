const API_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api')
  .replace(/\/+$/, '')

export const SESSION_EXPIRED = 'univibe:session-expired'
export const PERMISSIONS_CHANGED = 'univibe:permissions-changed'

interface ApiErrorBody {
  message?: string
  validationErrors?: Record<string, string> | null
}

export class ApiError extends Error {
  status: number
  validationErrors: Record<string, string>

  constructor(
    message: string,
    status: number,
    fields: Record<string, string> = {},
  ) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.validationErrors = fields
  }
}

export function errorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : 'No se pudo completar la operación'
}

/**
 * Único lugar que conoce fetch, las cookies y los errores HTTP.
 * Los servicios y las páginas no repiten esta configuración.
 */
export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const headers = new Headers(options.headers)
  headers.set('Accept', 'application/json')

  if (options.body != null && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  let response: Response

  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers,
      credentials: 'include',
    })
  } catch (error) {
    if (options.signal?.aborted) throw error

    throw new ApiError(
      'No se pudo conectar con la API. Revisa el backend y CORS.',
      0,
    )
  }

  const isAuthRequest = path.startsWith('/auth/')

  // Una sesión vencida debe devolver al usuario al login.
  if (response.status === 401 && !isAuthRequest) {
    window.dispatchEvent(new Event(SESSION_EXPIRED))
  }

  // Si cambió el rol, refrescamos la información de la sesión.
  if (response.status === 403 && !isAuthRequest) {
    window.dispatchEvent(new Event(PERMISSIONS_CHANGED))
  }

  // Logout devuelve 204 sin contenido.
  if (response.status === 204) {
    return undefined as T
  }

  const text = await response.text()
  let body: unknown = null

  if (text) {
    try {
      body = JSON.parse(text)
    } catch {
      throw new ApiError(
        'La API no devolvió JSON válido. Revisa VITE_API_URL.',
        response.status,
      )
    }
  }

  if (!response.ok) {
    const failure = (body ?? {}) as ApiErrorBody

    throw new ApiError(
      failure.message ?? `La solicitud falló (${response.status})`,
      response.status,
      failure.validationErrors ?? {},
    )
  }

  return body as T
}