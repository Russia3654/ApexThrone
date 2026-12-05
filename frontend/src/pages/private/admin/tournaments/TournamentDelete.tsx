import { useNavigate, useParams } from 'react-router-dom';
import { deleteTournament } from '../../../../api/adminTournamentsApi';
import Button from '../../../../components/ui/Buttons/Button';
import ErrorBanner from '../../../../components/ui/Dashboard/ErrorBanner';
import FormCard from '../../../../components/ui/Dashboard/FormCard';
import LinkButton from '../../../../components/ui/Links/LinkButton';
import PageHeader from '../../../../components/ui/Dashboard/PageHeader';
import { useAdminTournament } from '../../../../hooks/useAdminTournament';
import { useDeleteAction } from '../../../../hooks/useDeleteAction';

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
        <FormCard tone="danger">
          <div className="space-y-4">
            <h2 className="text-2xl font-bold">{`Delete "${state.tournament.name}"?`}</h2>
            <p>
              Its team registrations are removed too. <strong>This cannot be undone.</strong>
            </p>
            {error && <ErrorBanner message={error} />}
            <div className="flex gap-3">
              <Button variant="danger" onClick={handleDelete} disabled={deleting}>
                {deleting ? 'Deleting...' : 'Yes, delete'}
              </Button>
              <LinkButton to="/admin/tournaments" variant="primaryOutline">
                Cancel
              </LinkButton>
            </div>
          </div>
        </FormCard>
      )}
    </div>
  );
}
