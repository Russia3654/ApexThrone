import { useNavigate, useParams } from 'react-router-dom';
import { deleteTournament } from '../../../../api/adminTournamentsApi';
import Button from '../../../../components/ui/Buttons/Button';
import DetailsList from '../../../../components/ui/Dashboard/DetailsList';
import PageHeader from '../../../../components/ui/Dashboard/PageHeader';
import { useAdminTournament } from '../../../../hooks/useAdminTournament';
import { useDeleteAction } from '../../../../hooks/useDeleteAction';
import { formatDate } from '../../../../utils/formatDate';

export default function TournamentDelete() {
  const { id } = useParams();
  const navigate = useNavigate();
  const tournamentId = Number(id);
  const state = useAdminTournament(tournamentId);
  const { deleting, error, handleDelete } = useDeleteAction(
    () => deleteTournament(tournamentId),
    () => navigate('/admin/tournaments'),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Delete Tournament"
        backLink={{ to: '/admin/tournaments', label: 'Back to Tournaments' }}
      />
      {state.status === 'loading' && <p role="status">Loading...</p>}
      {state.status === 'error' && (
        <p role="alert" className="text-crimson">
          {state.message}
        </p>
      )}
      {state.status === 'ready' && (
        <>
          <DetailsList
            rows={[
              ['Name', state.tournament.name],
              ['Start date', formatDate(state.tournament.start_date)],
              ['Maximum teams', state.tournament.max_teams],
              ['Status', state.tournament.status],
            ]}
          />
          <p>
            Deleting this tournament also removes its team registrations. This cannot be undone.
          </p>
          {error && (
            <p role="alert" className="text-crimson">
              {error}
            </p>
          )}
          <Button variant="danger" onClick={handleDelete} disabled={deleting}>
            {deleting ? 'Deleting...' : 'Delete tournament'}
          </Button>
        </>
      )}
    </div>
  );
}
