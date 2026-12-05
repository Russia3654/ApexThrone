import { TournamentsState } from '../../../hooks/useTournaments';
import TournamentCard from './TournamentCard';

type TournamentListProps = { state: TournamentsState; limit?: number };

export default function TournamentList({ state, limit }: TournamentListProps) {
  if (state.status === 'loading') {
    return (
      <p role="status" className="text-ink-muted">
        Loading tournaments...
      </p>
    );
  }
  if (state.status === 'error') {
    return (
      <p role="alert" className="text-crimson">
        {state.message}
      </p>
    );
  }
  if (state.tournaments.length === 0) {
    return <p className="text-ink-muted">No tournaments announced yet. Check back soon.</p>;
  }
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {state.tournaments.slice(0, limit).map((tournament) => (
        <TournamentCard key={tournament.id} tournament={tournament} />
      ))}
    </ul>
  );
}
