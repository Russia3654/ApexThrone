import { TournamentsState } from '../../../hooks/useTournaments';
import LinkButton from '../Links/LinkButton';
import TournamentList from '../Tournaments/TournamentList';
import FeaturedTournament from './FeaturedTournament';
import SectionTitle from './SectionTitle';

export default function UpcomingTournaments({ state }: { state: TournamentsState }) {
  const hasAny = state.status === 'ready' && state.tournaments.length > 0;
  const rest =
    state.status === 'ready' ? { ...state, tournaments: state.tournaments.slice(1, 4) } : state;

  return (
    <section aria-labelledby="upcoming-title" className="space-y-10">
      <SectionTitle
        id="upcoming-title"
        eyebrow="03 / Next up"
        title="Upcoming"
        accent="tournaments"
      />
      {state.status === 'ready' && hasAny && (
        <FeaturedTournament tournament={state.tournaments[0]} />
      )}
      {(!hasAny || rest.status !== 'ready' || rest.tournaments.length > 0) && (
        <TournamentList state={rest} />
      )}
      <div>
        <LinkButton to="/tournaments" variant="primaryOutline">
          All tournaments
        </LinkButton>
      </div>
    </section>
  );
}
