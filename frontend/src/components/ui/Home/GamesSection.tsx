import { GamesState } from '../../../hooks/useGames';
import GameTile from './GameTile';
import SectionTitle from './SectionTitle';

export default function GamesSection({ state }: { state: GamesState }) {
  return (
    <section aria-labelledby="games-title" className="space-y-8">
      <SectionTitle id="games-title" eyebrow="Pick your arena" title="Our" accent="games" />
      {state.status === 'loading' && (
        <p role="status" className="text-center text-ink-muted">
          Loading games...
        </p>
      )}
      {state.status === 'error' && (
        <p role="alert" className="text-center text-crimson">
          {state.message}
        </p>
      )}
      {state.status === 'ready' && state.games.length === 0 && (
        <p className="text-center text-ink-muted">No games are available yet.</p>
      )}
      {state.status === 'ready' && state.games.length > 0 && (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {state.games.map((game) => (
            <GameTile key={game.id} name={game.name} teamSize={game.team_size} />
          ))}
        </ul>
      )}
    </section>
  );
}
