import { GamesState } from '../../../hooks/useGames';
import StateMessage from '../Content/StateMessage';
import GameTile from './GameTile';
import SectionTitle from './SectionTitle';

export default function GamesSection({ state }: { state: GamesState }) {
  return (
    <section aria-labelledby="games-title" className="space-y-8">
      <SectionTitle id="games-title" eyebrow="02 / Pick a side" title="Choose your" accent="game" />
      {state.status === 'loading' && <StateMessage kind="loading" label="Loading games..." />}
      {state.status === 'error' && <StateMessage kind="error" message={state.message} />}
      {state.status === 'ready' && state.games.length === 0 && (
        <StateMessage kind="empty" title="No games yet" text="No games are available yet." />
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
