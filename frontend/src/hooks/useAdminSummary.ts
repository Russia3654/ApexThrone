import { useAdminTeams } from './useAdminTeams';

export type AdminSummaryState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; pending: number; total: number };

export function useAdminSummary(): AdminSummaryState {
  const { state } = useAdminTeams();
  if (state.status !== 'ready') return state;
  return {
    status: 'ready',
    pending: state.teams.filter((team) => team.status === 'pending').length,
    total: state.teams.length,
  };
}
