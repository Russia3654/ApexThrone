import AdminTeamRow from '../../../../components/ui/Dashboard/AdminTeamRow';
import DataTable from '../../../../components/ui/Dashboard/DataTable';
import PageHeader from '../../../../components/ui/Dashboard/PageHeader';
import { useAdminTeams } from '../../../../hooks/useAdminTeams';

const COLUMNS = ['Team', 'Game', 'Owner', 'Status', 'Actions'];

export default function AdminTeams() {
  const { state, busyId, actionError, decide } = useAdminTeams();

  return (
    <div className="space-y-6">
      <PageHeader title="Teams" backLink={{ to: '/admin', label: 'Back to Admin Menu' }} />
      {actionError && (
        <p role="alert" className="text-crimson">
          {actionError}
        </p>
      )}
      {state.status === 'loading' && <p role="status">Loading teams...</p>}
      {state.status === 'error' && (
        <p role="alert" className="text-crimson">
          {state.message}
        </p>
      )}
      {state.status === 'ready' && state.teams.length === 0 && <p>No teams yet.</p>}
      {state.status === 'ready' && state.teams.length > 0 && (
        <DataTable label="Teams" columns={COLUMNS}>
          {state.teams.map((team) => (
            <AdminTeamRow key={team.id} team={team} busy={busyId !== null} onDecide={decide} />
          ))}
        </DataTable>
      )}
    </div>
  );
}
