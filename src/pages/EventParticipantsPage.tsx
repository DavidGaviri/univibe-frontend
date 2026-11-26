import { useCallback } from 'react'
import { organizerService } from '../features/organizer/organizerService'
import { formatEventDate } from '../features/events/eventPresentation'
import { AppShell } from '../shared/components/AppShell'
import { RequestState } from '../shared/components/RequestState'
import { useRemoteData } from '../shared/hooks/useRemoteData'
import { navigate } from '../shared/navigation/navigation'

export function EventParticipantsPage({ id }: { id: number }) {
  const load = useCallback(async (signal: AbortSignal) => {
    const [event, participants] = await Promise.all([organizerService.get(id, signal), organizerService.participants(id, signal)])
    return { event, participants }
  }, [id])
  const result = useRemoteData(load)
  return <AppShell title="Participantes inscritos" subtitle="HU09: consulta exclusivamente las inscripciones de este evento.">
    <div className="toolbar">
      <button className="button button-ghost" onClick={() => navigate('/organizer/events')}>Volver a mis eventos</button>
      <button className="button button-secondary" onClick={result.reload} disabled={result.loading}>Actualizar</button>
    </div>
    <RequestState loading={result.loading} error={result.error} onRetry={result.reload} />
    {!result.loading && !result.error && result.data && <section className="info-card">
      <h2>{result.data.event.title}</h2><p>Inscritos: {result.data.participants.length} / {result.data.event.maxCapacity}</p>
      {result.data.participants.length === 0 ? <p>No hay participantes inscritos todavía.</p> :
        <div className="participant-table-wrap"><table className="participant-table">
          <thead><tr><th>Nombre</th><th>Correo</th><th>Fecha de inscripción</th></tr></thead>
          <tbody>{result.data.participants.map(p => <tr key={p.enrollmentId}>
            <td>{p.name}</td><td>{p.email}</td><td>{formatEventDate(p.enrolledAt)}</td>
          </tr>)}</tbody>
        </table></div>}
    </section>}
  </AppShell>
}
