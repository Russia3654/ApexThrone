import AdminTeamRow from '../../../../components/ui/Dashboard/AdminTeamRow';
import DataTable from '../../../../components/ui/Dashboard/DataTable';
import StateMessage from '../../../../components/ui/Content/StateMessage';
import PageHeader from '../../../../components/ui/Dashboard/PageHeader';
import Pagination from '../../../../components/ui/Dashboard/Pagination';
import { usePagination } from '../../../../hooks/usePagination';
import { useAdminTeams } from '../../../../hooks/useAdminTeams';

const COLUMNS = ['Team', 'Game', 'Owner', 'Status', 'Actions'];

export default function AdminTeams() {
  const { state, busyId, actionError, decide } = useAdminTeams();
  const paging = usePagination(state.status === 'ready' ? state.teams : []);

  return (
    <div className="space-y-6">
      <PageHeader title="Teams" backLink={{ to: '/admin', label: 'Back to Dashboard' }} />
      {actionError && (
        <p role="alert" className="text-crimson">
          {actionError}
        </p>
      )}
      {state.status === 'loading' && <StateMessage kind="loading" label="Loading teams..." />}
      {state.status === 'error' && <StateMessage kind="error" message={state.message} />}
      {state.status === 'ready' && state.teams.length === 0 && (
        <StateMessage kind="empty" title="No teams yet" />
      )}
      {state.status === 'ready' && state.teams.length > 0 && (
        <DataTable label="Teams" columns={COLUMNS}>
          {paging.rows.map((team) => (
            <AdminTeamRow key={team.id} team={team} busy={busyId !== null} onDecide={decide} />
          ))}
        </DataTable>
      )}
      <Pagination page={paging.page} pages={paging.pages} onChange={paging.goTo} />
    </div>
  );
}
