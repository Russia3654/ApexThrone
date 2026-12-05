import { TournamentsState } from '../../../hooks/useTournaments';
import LinkButton from '../Links/LinkButton';
import TournamentList from '../Tournaments/TournamentList';
import SectionTitle from './SectionTitle';

export default function UpcomingTournaments({ state }: { state: TournamentsState }) {
  return (
    <section aria-labelledby="upcoming-title" className="space-y-10">
      <SectionTitle
        id="upcoming-title"
        eyebrow="03 / Next up"
        title="Upcoming"
        accent="tournaments"
      />
      <TournamentList state={state} limit={3} />
      <div>
        <LinkButton to="/tournaments" variant="primaryOutline">
          All tournaments
        </LinkButton>
      </div>
    </section>
  );
}
