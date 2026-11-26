import { useRef, useState, type FormEvent } from 'react'

import {
  eventCreator,
  type EventCreator,
} from '../features/events/eventService'

import {
  CATEGORY_SUGGESTIONS,
  localDateTimeInput,
} from '../features/events/eventPresentation'

import { ApiError, errorMessage } from '../shared/api/apiClient'
import { AppShell } from '../shared/components/AppShell'
import { navigate } from '../shared/navigation/navigation'
import type { EventSummary } from '../features/events/types'
import { organizerService } from '../features/organizer/organizerService'

const initial = {
  title: '',
  description: '',
  startDate: '',
  location: '',
  category: '',
  maxCapacity: '',
}

export function CreateEventPage({
  service = eventCreator,
  editing,
}: {
  service?: EventCreator
  editing?: EventSummary
}) {
  // HU08: reutiliza el formulario de RF04 sin duplicar validaciones ni campos.
  const [form, setForm] = useState(() => editing ? {
    title: editing.title, description: editing.description,
    startDate: editing.startDate.slice(0, 19), location: editing.location,
    category: editing.category, maxCapacity: String(editing.maxCapacity),
  } : initial)
  const [fields, setFields] = useState<Record<string, string>>({})
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Evita enviar dos solicitudes por clics repetidos.
  const locked = useRef(false)

  const update = (key: keyof typeof initial, value: string) => {
    setForm(old => ({ ...old, [key]: value }))
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (locked.current) return

    setError('')
    setFields({})

    const issues: Record<string, string> = {}

    for (const key of [
      'title',
      'description',
      'location',
      'category',
    ] as const) {
      if (!form[key].trim()) {
        issues[key] = 'Este campo es obligatorio'
      }
    }

    const capacity = Number(form.maxCapacity)

    if (
      !Number.isInteger(capacity) ||
      capacity < 1 ||
      capacity > 100000
    ) {
      issues.maxCapacity = 'Ingresa un número entero entre 1 y 100000'
    }

    if (
      !form.startDate ||
      !(new Date(form.startDate).getTime() > Date.now())
    ) {
      issues.startDate = 'Selecciona una fecha y hora futuras'
    }

    if (Object.keys(issues).length) {
      setFields(issues)
      return
    }

    locked.current = true
    setSubmitting(true)

    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        location: form.location.trim(),
        category: form.category.trim(),

        // LocalDateTime: no convertir a UTC con toISOString().
        startDate:
          form.startDate.length === 16
            ? `${form.startDate}:00`
            : form.startDate,

        maxCapacity: capacity,
      }
      if (editing) {
        await organizerService.edit(editing.id, payload)
        navigate('/organizer/events?updated=1')
      } else {
        const saved = await service.create(payload)
        navigate(`/events/${saved.id}?created=1`)
      }
    } catch (failure) {
      setError(errorMessage(failure))

      if (failure instanceof ApiError) {
        setFields(failure.validationErrors)
      }
    } finally {
      locked.current = false
      setSubmitting(false)
    }
  }

  return (
    <AppShell
      title={editing ? 'Editar evento' : 'Crear y publicar evento'}
      subtitle={editing ? 'HU08: actualiza un evento activo. Los inscritos serán avisados si hay cambios.' : 'RF04: todos los campos son obligatorios. El evento queda publicado al guardar.'}
    >
      <form className="info-card event-form" onSubmit={submit}>
        {error && (
          <div className="alert alert-error full-row" role="alert">
            {error}
          </div>
        )}

        <fieldset className="form-fields" disabled={submitting}>
          <label className="field full-row">
            <span>Nombre del evento</span>

            <input
              value={form.title}
              onChange={event => update('title', event.target.value)}
              maxLength={150}
              required
            />

            {fields.title && (
              <small className="field-error">{fields.title}</small>
            )}
          </label>

          <label className="field full-row">
            <span>Descripción</span>

            <textarea
              value={form.description}
              onChange={event =>
                update('description', event.target.value)
              }
              maxLength={2000}
              rows={5}
              required
            />

            {fields.description && (
              <small className="field-error">
                {fields.description}
              </small>
            )}
          </label>

          <label className="field">
            <span>Fecha y hora local</span>

            <input
              type="datetime-local"
              step={1}
              value={form.startDate}
              min={localDateTimeInput()}
              onChange={event =>
                update('startDate', event.target.value)
              }
              required
            />

            {fields.startDate && (
              <small className="field-error">{fields.startDate}</small>
            )}
          </label>

          <label className="field">
            <span>Lugar</span>

            <input
              value={form.location}
              onChange={event =>
                update('location', event.target.value)
              }
              maxLength={255}
              required
            />

            {fields.location && (
              <small className="field-error">{fields.location}</small>
            )}
          </label>

          <label className="field">
            <span>Categoría</span>

            <input
              list="create-categories"
              value={form.category}
              onChange={event =>
                update('category', event.target.value)
              }
              maxLength={60}
              required
            />

            <datalist id="create-categories">
              {CATEGORY_SUGGESTIONS.map(value => (
                <option key={value} value={value} />
              ))}
            </datalist>

            {fields.category && (
              <small className="field-error">{fields.category}</small>
            )}
          </label>

          <label className="field">
            <span>Cupos máximos</span>

            <input
              type="number"
              value={form.maxCapacity}
              min={1}
              max={100000}
              step={1}
              onChange={event =>
                update('maxCapacity', event.target.value)
              }
              required
            />

            {fields.maxCapacity && (
              <small className="field-error">
                {fields.maxCapacity}
              </small>
            )}
          </label>
        </fieldset>

        <div className="actions full-row">
          <button
            className="button button-primary"
            disabled={submitting}
          >
            {submitting ? 'Guardando...' : editing ? 'Guardar cambios' : 'Crear y publicar'}
          </button>

          <button
            type="button"
            className="button button-ghost"
            disabled={submitting}
            onClick={() => navigate(editing ? '/organizer/events' : '/events')}
          >
            {editing ? 'Volver a mis eventos' : 'Volver al catálogo'}
          </button>
        </div>
      </form>
    </AppShell>
  )
}