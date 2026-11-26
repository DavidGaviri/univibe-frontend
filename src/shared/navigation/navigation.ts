import { useSyncExternalStore } from 'react'
import type { Role } from '../../features/auth/types'

/**
 * Navegación interna.
 * replace=true reemplaza la entrada actual del historial.
 */
export function navigate(path: string, replace = false) {
  const target = new URL(path, window.location.origin)

  if (target.origin !== window.location.origin) {
    throw new Error('La navegación debe permanecer dentro de UniVibe')
  }

  const next = target.pathname + target.search

  if (next === readLocation()) return

  if (replace) {
    window.history.replaceState({}, '', next)
  } else {
    window.history.pushState({}, '', next)
  }

  window.dispatchEvent(new PopStateEvent('popstate'))
}

function readLocation() {
  return window.location.pathname + window.location.search
}

function subscribe(listener: () => void) {
  window.addEventListener('popstate', listener)

  return () => {
    window.removeEventListener('popstate', listener)
  }
}

export function useLocationPath() {
  return useSyncExternalStore(subscribe, readLocation)
}

export function homePathForRole(role: Role): string {
  return {
    ADMIN: '/admin',
    ORGANIZER: '/organizer',
    STUDENT: '/student',
  }[role]
}