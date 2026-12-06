import { useParams } from 'react-router-dom';
import BackLink from '../../components/ui/Links/BackLink';
import LinkButton from '../../components/ui/Links/LinkButton';
import Countdown from '../../components/ui/Tournaments/Countdown';
import MoreTournaments from '../../components/ui/Tournaments/MoreTournaments';
import TournamentDetails from '../../components/ui/Tournaments/TournamentDetails';
import { useTournament } from '../../hooks/useTournament';
import { useTournaments } from '../../hooks/useTournaments';
import { useUserAuth } from '../../hooks/useUserAuth';
import { isPastDate } from '../../utils/localDate';
import TournamentRegistration from './TournamentRegistration';

export default function TournamentPage() {
  const { id = '' } = useParams();
  const state = useTournament(Number(id));
  const upcoming = useTournaments();
  const { state: auth } = useUserAuth();
  const tournament = state.status === 'ready' ? state.tournament : null;
  // a tournament that is over cannot be entered: no side column, and one column of content
  const isOpen = tournament !== null && !isPastDate(tournament.start_date);

  return (
    <div className="flex flex-col gap-6">
      <BackLink to="/tournaments">All tournaments</BackLink>
      <div className={`grid items-start gap-6 ${isOpen ? 'lg:grid-cols-[2fr_1fr]' : ''}`}>
        <TournamentDetails state={state} />
        {tournament !== null && isOpen && (
          <aside className="flex flex-col gap-6">
            {auth.status === 'authenticated' && <TournamentRegistration tournament={tournament} />}
            {auth.status === 'anonymous' && (
              <section className="cut-corners flex flex-col items-start gap-3 bg-surface p-6 ring-1 ring-gold/30">
                <h2 className="font-display text-xl font-bold text-gold">Register a team</h2>
                <p>Sign in to register your team.</p>
                <LinkButton to="/login">Sign in</LinkButton>
              </section>
            )}
            <Countdown startDate={tournament.start_date} />
            <MoreTournaments state={upcoming} currentId={tournament.id} />
          </aside>
        )}
      </div>
    </div>
  );
}
