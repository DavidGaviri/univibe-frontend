interface Props {
  loading?: boolean
  error?: string
  onRetry?: () => void
}

export function RequestState({ loading, error, onRetry }: Props) {
  if (loading) {
    return (
      <p role="status" className="empty-state">
        Cargando...
      </p>
    )
  }

  if (!error) return null

  return (
    <div className="alert alert-error" role="alert">
      <p>{error}</p>

      {onRetry && (
        <button
          className="button button-ghost"
          onClick={onRetry}
        >
          Reintentar
        </button>
      )}
    </div>
  )
}