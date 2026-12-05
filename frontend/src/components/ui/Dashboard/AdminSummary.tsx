import { AdminSummaryState } from '../../../hooks/useAdminSummary';
import StatCard from './StatCard';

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
    <section aria-labelledby="summary-title">
      <h2 id="summary-title" className="mb-3 font-display text-xl font-bold">
        Teams
      </h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <StatCard
          value={state.pending}
          tone="crimson"
          label={
            state.pending === 1 ? 'team is waiting for approval' : 'teams are waiting for approval'
          }
        />
        <StatCard value={state.total} label="in total" />
      </div>
    </section>
  );
}
