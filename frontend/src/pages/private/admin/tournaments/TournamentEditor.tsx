import { useNavigate, useParams } from 'react-router-dom';
import PageHeader from '../../../../components/ui/Dashboard/PageHeader';
import TournamentForm from '../../../../components/ui/Forms/TournamentForm';
import { useTournamentForm } from '../../../../hooks/useTournamentForm';

export default function TournamentEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const tournamentId = id === undefined ? null : Number(id);
  const { load, values, error, saving, handleChange, handleSubmit } = useTournamentForm(
    tournamentId,
    () => navigate('/admin/tournaments'),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title={tournamentId === null ? 'Add Tournament' : 'Edit Tournament'}
        backLink={{ to: '/admin/tournaments', label: 'Back to Tournaments' }}
      />
      {load.status === 'loading' && <p role="status">Loading...</p>}
      {load.status === 'error' && (
        <p role="alert" className="text-crimson">
          {load.message}
        </p>
      )}
      {load.status === 'ready' && (
        <TournamentForm
          values={values}
          gameOptions={load.gameOptions}
          error={error}
          saving={saving}
          onChange={handleChange}
          onSubmit={handleSubmit}
          onCancel={() => navigate('/admin/tournaments')}
        />
      )}
    </div>
  );
}
