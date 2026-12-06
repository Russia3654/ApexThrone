import { useParams } from 'react-router-dom';
import BackLink from '../../components/ui/Links/BackLink';
import LinkButton from '../../components/ui/Links/LinkButton';
import TournamentDetails from '../../components/ui/Tournaments/TournamentDetails';
import { useTournament } from '../../hooks/useTournament';
import { useUserAuth } from '../../hooks/useUserAuth';
import { isPastDate } from '../../utils/localDate';
import TournamentRegistration from './TournamentRegistration';

export default function TournamentPage() {
  const { id = '' } = useParams();
  const state = useTournament(Number(id));
  const { state: auth } = useUserAuth();
  // a tournament that is over cannot be entered: no register box, and one column
  const canRegister = state.status === 'ready' && !isPastDate(state.tournament.start_date);

  return (
    <div className="flex flex-col gap-6">
      <BackLink to="/tournaments">All tournaments</BackLink>
      <div className={`grid items-start gap-6 ${canRegister ? 'lg:grid-cols-[2fr_1fr]' : ''}`}>
        <TournamentDetails state={state} />
        {state.status === 'ready' && canRegister && auth.status === 'authenticated' && (
          <TournamentRegistration tournament={state.tournament} />
        )}
        {canRegister && auth.status === 'anonymous' && (
          <section className="cut-corners flex flex-col items-start gap-3 bg-surface p-6 ring-1 ring-gold/30">
            <h2 className="font-display text-xl font-bold text-gold">Register a team</h2>
            <p>Sign in to register your team.</p>
            <LinkButton to="/login">Sign in</LinkButton>
          </section>
        )}
      </div>
    </div>
  );
}
