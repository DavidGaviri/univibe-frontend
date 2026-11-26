import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'

import {
  ApiError,
  SESSION_EXPIRED,
  PERMISSIONS_CHANGED,
} from '../../shared/api/apiClient'

import { authService } from './authService'
import type { LoginPayload, User } from './types'

interface AuthContextValue {
  user: User | null
  loading: boolean
  login: (payload: LoginPayload) => Promise<User>
  logout: () => Promise<void>
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

/**
 * Mantiene el estado de sesión.
 * No almacena contraseñas ni tokens en localStorage.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  // Evita que una respuesta antigua sobrescriba una sesión más reciente.
  const revision = useRef(0)

  const refreshUser = useCallback(async () => {
    const current = ++revision.current

    try {
      const result = await authService.me()

      if (current === revision.current) {
        setUser(result)
      }
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        if (current === revision.current) {
          setUser(null)
        }
        return
      }

      throw error
    }
  }, [])

  useEffect(() => {
    let active = true

    void refreshUser()
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false)
      })

    const expire = () => {
      revision.current++
      setUser(null)
    }

    const refresh = () => {
      void refreshUser().catch(() => {})
    }

    window.addEventListener(SESSION_EXPIRED, expire)
    window.addEventListener(PERMISSIONS_CHANGED, refresh)
    window.addEventListener('focus', refresh)

    return () => {
      active = false
      revision.current++

      window.removeEventListener(SESSION_EXPIRED, expire)
      window.removeEventListener(PERMISSIONS_CHANGED, refresh)
      window.removeEventListener('focus', refresh)
    }
  }, [refreshUser])

  const login = useCallback(async (payload: LoginPayload) => {
    const response = await authService.login(payload)

    revision.current++
    setUser(response.user)

    return response.user
  }, [])

  const logout = useCallback(async () => {
    try {
      await authService.logout()
    } catch (error) {
      if (!(error instanceof ApiError && error.status === 401)) {
        throw error
      }
    }

    revision.current++
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({ user, loading, login, logout, refreshUser }),
    [user, loading, login, logout, refreshUser],
  )

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth debe usarse dentro de AuthProvider')
  }

  return context
}