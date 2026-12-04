import { useParams } from 'react-router-dom';
import TournamentDetails from '../../components/ui/Tournaments/TournamentDetails';
import BackLink from '../../components/ui/Links/BackLink';
import { useTournament } from '../../hooks/useTournament';

export default function TournamentPage() {
  const { id = '' } = useParams();
  const state = useTournament(Number(id));

  return (
    <div className="flex flex-col gap-6">
      <TournamentDetails state={state} />
      <BackLink to="/tournaments">All tournaments</BackLink>
    </div>
  );
}
