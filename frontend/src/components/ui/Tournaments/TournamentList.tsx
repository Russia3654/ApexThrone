import { TournamentsState } from '../../../hooks/useTournaments';
import StateMessage from '../Content/StateMessage';
import TournamentCard from './TournamentCard';

type TournamentListProps = { state: TournamentsState; limit?: number };

export default function TournamentList({ state, limit }: TournamentListProps) {
  if (state.status === 'loading') {
    return <StateMessage kind="loading" label="Loading tournaments..." />;
  }
  if (state.status === 'error') {
    return <StateMessage kind="error" message={state.message} />;
  }
  if (state.tournaments.length === 0) {
    return (
      <StateMessage
        kind="empty"
        title="No tournaments yet"
        text="No tournaments announced yet. Check back soon."
      />
    );
  }
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {state.tournaments.slice(0, limit).map((tournament) => (
        <TournamentCard key={tournament.id} tournament={tournament} />
      ))}
    </ul>
  );
}
