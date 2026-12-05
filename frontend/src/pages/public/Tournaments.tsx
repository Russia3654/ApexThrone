import { useState } from 'react';
import watchParty from '../../assets/art/photo-watch-party.jpg';
import PageHero from '../../components/ui/Content/PageHero';
import GameFilter from '../../components/ui/Tournaments/GameFilter';
import TournamentList from '../../components/ui/Tournaments/TournamentList';
import { useTournaments } from '../../hooks/useTournaments';
import { filterByGame, gamesOf } from '../../utils/filterByGame';

export default function Tournaments() {
  const state = useTournaments();
  const [game, setGame] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-6">
      <PageHero title="Upcoming tournaments" image={watchParty} />
      {state.status === 'ready' && state.tournaments.length > 0 && (
        <GameFilter games={gamesOf(state.tournaments)} selected={game} onSelect={setGame} />
      )}
      <TournamentList
        state={
          state.status === 'ready'
            ? { status: 'ready', tournaments: filterByGame(state.tournaments, game) }
            : state
        }
      />
    </div>
  );
}
