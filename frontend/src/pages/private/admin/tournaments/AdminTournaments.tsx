import AdminTournamentRow from '../../../../components/ui/Dashboard/AdminTournamentRow';
import DataTable from '../../../../components/ui/Dashboard/DataTable';
import PageHeader from '../../../../components/ui/Dashboard/PageHeader';
import LinkButton from '../../../../components/ui/Links/LinkButton';
import { useAdminTournaments } from '../../../../hooks/useAdminTournaments';

const COLUMNS = ['Name', 'Game', 'Date', 'Teams', 'Status', 'Actions'];

export default function AdminTournaments() {
  const state = useAdminTournaments();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tournaments"
        backLink={{ to: '/admin', label: 'Back to Dashboard' }}
        actions={<LinkButton to="/admin/tournaments/new">Add Tournament</LinkButton>}
      />
      {state.status === 'loading' && <p role="status">Loading tournaments...</p>}
      {state.status === 'error' && (
        <p role="alert" className="text-crimson">
          {state.message}
        </p>
      )}
      {state.status === 'ready' && state.tournaments.length === 0 && <p>No tournaments yet.</p>}
      {state.status === 'ready' && state.tournaments.length > 0 && (
        <DataTable label="Tournaments" columns={COLUMNS}>
          {state.tournaments.map((tournament) => (
            <AdminTournamentRow key={tournament.id} tournament={tournament} />
          ))}
        </DataTable>
      )}
    </div>
  );
}
