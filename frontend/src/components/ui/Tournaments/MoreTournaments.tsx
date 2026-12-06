import { Link } from 'react-router-dom';
import { TournamentsState } from '../../../hooks/useTournaments';
import { formatDate } from '../../../utils/formatDate';

const MAX_SHOWN = 3;

type MoreTournamentsProps = { state: TournamentsState; currentId: number };

export default function MoreTournaments({ state, currentId }: MoreTournamentsProps) {
  const others =
    state.status === 'ready'
      ? state.tournaments.filter((tournament) => tournament.id !== currentId).slice(0, MAX_SHOWN)
      : [];
  // nothing else to suggest: no box at all, not an empty one
  if (state.status === 'ready' && others.length === 0) return null;

  return (
    <section
      aria-labelledby="more-tournaments-title"
      className="cut-corners flex flex-col gap-3 border-t-2 border-gold bg-surface p-6"
    >
      <h2
        id="more-tournaments-title"
        className="font-display text-xl font-bold uppercase text-gold"
      >
        More tournaments
      </h2>
      {state.status === 'loading' && (
        <p role="status" className="text-ink-muted">
          Loading...
        </p>
      )}
      {state.status === 'error' && (
        <p role="alert" className="text-crimson">
          {state.message}
        </p>
      )}
      {others.length > 0 && (
        <ul className="flex flex-col gap-3">
          {others.map((tournament) => (
            <li key={tournament.id}>
              <Link
                to={`/tournaments/${tournament.id}`}
                className="block hover:text-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold"
              >
                <span className="block font-display text-lg font-bold">{tournament.name}</span>
                <span className="block text-sm text-ink-muted">
                  {`${tournament.game_name} · ${formatDate(tournament.start_date)}`}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
