import { useParams } from 'react-router-dom';
import BackLink from '../../components/ui/Links/BackLink';
import LinkButton from '../../components/ui/Links/LinkButton';
import TournamentDetails from '../../components/ui/Tournaments/TournamentDetails';
import { useTournament } from '../../hooks/useTournament';
import { useUserAuth } from '../../hooks/useUserAuth';
import TournamentRegistration from './TournamentRegistration';

export default function TournamentPage() {
  const { id = '' } = useParams();
  const state = useTournament(Number(id));
  const { state: auth } = useUserAuth();

  return (
    <div className="flex flex-col gap-6">
      <TournamentDetails state={state} />
      {state.status === 'ready' && auth.status === 'authenticated' && (
        <TournamentRegistration tournament={state.tournament} />
      )}
      {state.status === 'ready' && auth.status === 'anonymous' && (
        <div className="flex flex-col items-start gap-2">
          <p>Sign in to register your team.</p>
          <LinkButton to="/login">Sign in</LinkButton>
        </div>
      )}
      <BackLink to="/tournaments">All tournaments</BackLink>
    </div>
  );
}
