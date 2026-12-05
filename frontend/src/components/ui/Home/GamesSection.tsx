import { GamesState } from '../../../hooks/useGames';
import GameTile from './GameTile';
import SectionTitle from './SectionTitle';

export default function GamesSection({ state }: { state: GamesState }) {
  return (
    <section aria-labelledby="games-title" className="space-y-8">
      <SectionTitle id="games-title" eyebrow="02 / Pick a side" title="Choose your" accent="game" />
      {state.status === 'loading' && (
        <p role="status" className="text-ink-muted">
          Loading games...
        </p>
      )}
      {state.status === 'error' && (
        <p role="alert" className="text-crimson">
          {state.message}
        </p>
      )}
      {state.status === 'ready' && state.games.length === 0 && (
        <p className="text-ink-muted">No games are available yet.</p>
      )}
      {state.status === 'ready' && state.games.length > 0 && (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {state.games.map((game, index) => (
            <GameTile key={game.id} name={game.name} teamSize={game.team_size} number={index + 1} />
          ))}
        </ul>
      )}
    </section>
  );
}
