import { useCallback } from 'react'
import { organizerService } from '../features/organizer/organizerService'
import { hasStarted } from '../features/events/eventPresentation'
import { AppShell } from '../shared/components/AppShell'
import { RequestState } from '../shared/components/RequestState'
import { useRemoteData } from '../shared/hooks/useRemoteData'
import { navigate } from '../shared/navigation/navigation'
import { CreateEventPage } from './CreateEventPage'

export function EditEventPage({ id }: { id: number }) {
  const load = useCallback((signal: AbortSignal) => organizerService.get(id, signal), [id])
  const result = useRemoteData(load)
  if (!result.loading && !result.error && result.data?.status === 'PUBLISHED' && !hasStarted(result.data.startDate)) {
    return <CreateEventPage key={id} editing={result.data} />
  }
  return <AppShell title="Editar evento" subtitle="Solo se pueden modificar eventos propios y activos.">
    <button className="button button-ghost" onClick={() => navigate('/organizer/events')}>Volver a mis eventos</button>
    <RequestState loading={result.loading} error={result.error} onRetry={result.reload} />
    {!result.loading && !result.error && <p className="info-card">Este evento ya no se puede editar.</p>}
  </AppShell>
}
