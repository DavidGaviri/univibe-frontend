import { useCallback, useEffect, useState } from 'react'
import { errorMessage } from '../api/apiClient'

/**
 * Solo carga datos.
 * No conoce URLs, permisos ni reglas de eventos.
 */
export function useRemoteData<T>(
  load: (signal: AbortSignal) => Promise<T>,
) {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [version, setVersion] = useState(0)

  const reload = useCallback(() => {
    setVersion(value => value + 1)
  }, [])

  useEffect(() => {
    const controller = new AbortController()

    setLoading(true)
    setError('')

    void load(controller.signal)
      .then(result => {
        if (!controller.signal.aborted) {
          setData(result)
        }
      })
      .catch(failure => {
        if (!controller.signal.aborted) {
          setError(errorMessage(failure))
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      })

    return () => controller.abort()
  }, [load, version])

  return {
    data,
    setData,
    loading,
    error,
    reload,
  }
}