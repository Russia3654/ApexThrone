import { AdminTeamsState, useAdminTeams } from './useAdminTeams';

export type AdminSummaryState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; pending: number; total: number };

// Pure, so the dashboard can share one teams request with the pending table.
export function summarize(state: AdminTeamsState): AdminSummaryState {
  if (state.status !== 'ready') return state;
  return {
    status: 'ready',
    pending: state.teams.filter((team) => team.status === 'pending').length,
    total: state.teams.length,
  };
}

export function useAdminSummary(): AdminSummaryState {
  return summarize(useAdminTeams().state);
}
