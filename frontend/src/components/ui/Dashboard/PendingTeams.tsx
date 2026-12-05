import { AdminTeamsState } from '../../../hooks/useAdminTeams';
import { TeamDecision } from '../../../types/teams';
import StateMessage from '../Content/StateMessage';
import LinkButton from '../Links/LinkButton';
import AdminTeamRow from './AdminTeamRow';
import DataTable from './DataTable';

const COLUMNS = ['Team', 'Game', 'Owner', 'Status', 'Actions'];
const LIMIT = 5;

type PendingTeamsProps = {
  state: AdminTeamsState;
  busyId: number | null;
  onDecide: (id: number, decision: TeamDecision) => void;
};

// The teams waiting for approval, so the admin can decide without leaving the dashboard.
export default function PendingTeams({ state, busyId, onDecide }: PendingTeamsProps) {
  const pending = state.status === 'ready' ? state.teams.filter((t) => t.status === 'pending') : [];

  return (
    <section aria-labelledby="pending-title" className="space-y-3">
      <div className="flex items-center justify-between gap-4">
        <h2 id="pending-title" className="font-display text-xl font-bold">
          Pending teams
        </h2>
        <LinkButton to="/admin/teams" variant="primaryOutline">
          See all
        </LinkButton>
      </div>
      {state.status === 'loading' && (
        <StateMessage kind="loading" label="Loading teams..." cards={1} />
      )}
      {state.status === 'error' && <StateMessage kind="error" message={state.message} />}
      {state.status === 'ready' && pending.length === 0 && (
        <StateMessage kind="empty" title="All caught up" text="No team is waiting for approval." />
      )}
      {pending.length > 0 && (
        <DataTable label="Pending teams" columns={COLUMNS}>
          {pending.slice(0, LIMIT).map((team) => (
            <AdminTeamRow key={team.id} team={team} busy={busyId !== null} onDecide={onDecide} />
          ))}
        </DataTable>
      )}
    </section>
  );
}
