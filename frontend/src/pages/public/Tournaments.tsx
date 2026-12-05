import { useState } from 'react';
import watchParty from '../../assets/art/photo-watch-party.jpg';
import PageHero from '../../components/ui/Content/PageHero';
import FeaturedTournament from '../../components/ui/Home/FeaturedTournament';
import GameFilter from '../../components/ui/Tournaments/GameFilter';
import HowToJoin from '../../components/ui/Tournaments/HowToJoin';
import PastTournaments from '../../components/ui/Tournaments/PastTournaments';
import TournamentList from '../../components/ui/Tournaments/TournamentList';
import TournamentStatsStrip from '../../components/ui/Tournaments/TournamentStatsStrip';
import { useTournaments } from '../../hooks/useTournaments';
import { filterByGame, gamesOf } from '../../utils/filterByGame';
import { tournamentStats } from '../../utils/tournamentStats';

export default function Tournaments() {
  const state = useTournaments();
  const past = useTournaments(true);
  const [game, setGame] = useState<string | null>(null);

  const ready = state.status === 'ready' && state.tournaments.length > 0;
  // the soonest tournament is shown big, so the cards below leave it out (all games only)
  const featured = ready && game === null ? state.tournaments[0] : null;
  const cards =
    state.status === 'ready'
      ? filterByGame(state.tournaments, game).filter((item) => item.id !== featured?.id)
      : [];

  return (
    <div className="flex flex-col gap-8">
      <PageHero title="Upcoming tournaments" image={watchParty} />
      {state.status === 'ready' && (
        <TournamentStatsStrip stats={tournamentStats(state.tournaments)} />
      )}
      {featured && <FeaturedTournament tournament={featured} />}
      {ready && (
        <GameFilter games={gamesOf(state.tournaments)} selected={game} onSelect={setGame} />
      )}
      {(state.status !== 'ready' || cards.length > 0 || !featured) && (
        <TournamentList
          state={state.status === 'ready' ? { status: 'ready', tournaments: cards } : state}
        />
      )}
      <HowToJoin />
      <PastTournaments state={past} />
    </div>
  );
}
