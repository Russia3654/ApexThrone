import { AdminSummaryState } from '../../../hooks/useAdminSummary';

export default function AdminSummary({ state }: { state: AdminSummaryState }) {
  if (state.status === 'loading') {
    return (
      <p role="status" className="text-ink-muted">
        Loading the summary...
      </p>
    );
  }
  if (state.status === 'error') {
    return (
      <p role="alert" className="text-crimson">
        {state.message}
      </p>
    );
  }
  return (
    <section aria-labelledby="summary-title" className="cut-corners bg-surface p-6">
      <h2 id="summary-title" className="font-display text-xl font-bold">
        Teams
      </h2>
      <p className="font-display text-5xl font-bold text-gold">{state.pending}</p>
      <p className="text-ink-muted">
        {state.pending === 1 ? 'team is waiting for approval' : 'teams are waiting for approval'}
      </p>
      <p className="text-sm text-ink-muted">{`${state.total} in total`}</p>
    </section>
  );
}
