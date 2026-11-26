import { useCallback, useState, type FormEvent } from 'react'

import {
  eventCatalog,
  type EventCatalog,
} from '../features/events/eventService'

import { EventCard } from '../features/events/components/EventCard'

import {
  CATEGORY_SUGGESTIONS,
  eventSearchPath,
  readEventSearch,
} from '../features/events/eventPresentation'

import { AppShell } from '../shared/components/AppShell'
import { RequestState } from '../shared/components/RequestState'
import { useRemoteData } from '../shared/hooks/useRemoteData'
import { navigate } from '../shared/navigation/navigation'

interface Props {
  search: string
  service?: EventCatalog
}

/** RF05: depende del contrato EventCatalog. */
export function EventsPage({ search, service = eventCatalog }: Props) {
  const query = readEventSearch(search)
  const { q, category, page, size } = query

  const [text, setText] = useState(q)
  const [categoryInput, setCategory] = useState(category)
  const [pageSize, setPageSize] = useState(size)

  const load = useCallback(
    (signal: AbortSignal) =>
      service.search({ q, category, page, size }, signal),
    [service, q, category, page, size],
  )

  const result = useRemoteData(load)

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    navigate(eventSearchPath({
      q: text,
      category: categoryInput,
      page: 0,
      size: pageSize,
    }))

    result.reload()
  }

  const clear = () => {
    setText('')
    setCategory('')
    setPageSize(10)
    navigate('/events')
    result.reload()
  }

  return (
    <AppShell
      title="Eventos disponibles"
      subtitle="Busca actividades publicadas. En el detalle encontrarás los cupos actuales."
    >
      <form className="info-card search-form" onSubmit={submit}>
        <label className="field">
          <span>Nombre o descripción</span>

          <input
            value={text}
            onChange={event => setText(event.target.value)}
            maxLength={100}
            placeholder="Inteligencia artificial"
          />
        </label>

        <label className="field">
          <span>Categoría</span>

          <input
            list="search-categories"
            value={categoryInput}
            onChange={event => setCategory(event.target.value)}
            maxLength={60}
            placeholder="Todas"
          />
        </label>

        <datalist id="search-categories">
          {CATEGORY_SUGGESTIONS.map(value => (
            <option key={value} value={value} />
          ))}
        </datalist>

        <label className="field">
          <span>Por página</span>

          <select
            value={pageSize}
            onChange={event => setPageSize(Number(event.target.value))}
          >
            {[10, 20, 50].map(value => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>

        <div className="actions">
          <button className="button button-primary">
            Buscar
          </button>

          <button
            type="button"
            className="button button-ghost"
            onClick={clear}
          >
            Limpiar
          </button>
        </div>
      </form>

      <RequestState
        loading={result.loading}
        error={result.error}
        onRetry={result.reload}
      />

      {!result.loading && !result.error && result.data && (
        <>
          <p role="status">
            {result.data.totalElements} eventos encontrados
          </p>

          {result.data.content.length === 0 ? (
            <div className="info-card">
              <p>
                {result.data.totalElements === 0
                  ? 'No se encontraron eventos que coincidan con la búsqueda.'
                  : 'Esta página no contiene resultados.'}
              </p>

              {page > 0 && (
                <button
                  className="button button-secondary"
                  onClick={() =>
                    navigate(eventSearchPath({ ...query, page: 0 }))
                  }
                >
                  Ir a la primera página
                </button>
              )}
            </div>
          ) : (
            <section className="event-grid">
              {result.data.content.map(event => (
                <EventCard key={event.id} event={event} />
              ))}
            </section>
          )}

          {result.data.totalPages > 0 && (
            <nav
              className="pagination"
              aria-label="Páginas de eventos"
            >
              <button
                className="button button-ghost"
                disabled={page === 0}
                onClick={() =>
                  navigate(eventSearchPath({
                    ...query,
                    page: page - 1,
                  }))
                }
              >
                Anterior
              </button>

              <span>
                Página {page + 1} de {result.data.totalPages}
              </span>

              <button
                className="button button-ghost"
                disabled={result.data.last}
                onClick={() =>
                  navigate(eventSearchPath({
                    ...query,
                    page: page + 1,
                  }))
                }
              >
                Siguiente
              </button>
            </nav>
          )}
        </>
      )}
    </AppShell>
  )
}