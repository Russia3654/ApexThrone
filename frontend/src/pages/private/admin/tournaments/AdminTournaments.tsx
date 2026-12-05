import AdminTournamentRow from '../../../../components/ui/Dashboard/AdminTournamentRow';
import DataTable from '../../../../components/ui/Dashboard/DataTable';
import StateMessage from '../../../../components/ui/Content/StateMessage';
import PageHeader from '../../../../components/ui/Dashboard/PageHeader';
import LinkButton from '../../../../components/ui/Links/LinkButton';
import Pagination from '../../../../components/ui/Dashboard/Pagination';
import { usePagination } from '../../../../hooks/usePagination';
import { useAdminTournaments } from '../../../../hooks/useAdminTournaments';

const COLUMNS = ['Name', 'Game', 'Date', 'Teams', 'Status', 'Actions'];

export default function AdminTournaments() {
  const state = useAdminTournaments();
  const paging = usePagination(state.status === 'ready' ? state.tournaments : []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tournaments"
        backLink={{ to: '/admin', label: 'Back to Dashboard' }}
        actions={<LinkButton to="/admin/tournaments/new">Add Tournament</LinkButton>}
      />
      {state.status === 'loading' && <StateMessage kind="loading" label="Loading tournaments..." />}
      {state.status === 'error' && <StateMessage kind="error" message={state.message} />}
      {state.status === 'ready' && state.tournaments.length === 0 && (
        <StateMessage kind="empty" title="No tournaments yet" />
      )}
      {state.status === 'ready' && state.tournaments.length > 0 && (
        <DataTable label="Tournaments" columns={COLUMNS}>
          {paging.rows.map((tournament) => (
            <AdminTournamentRow key={tournament.id} tournament={tournament} />
          ))}
        </DataTable>
      )}
      <Pagination page={paging.page} pages={paging.pages} onChange={paging.goTo} />
    </div>
  );
}
