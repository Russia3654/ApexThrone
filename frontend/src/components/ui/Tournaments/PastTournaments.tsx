import { Link } from 'react-router-dom';
import { TournamentsState } from '../../../hooks/useTournaments';
import { formatDate } from '../../../utils/formatDate';

// Tournaments that already started. Quiet on purpose: while loading, on an error or when
// there are none, the section is simply not there, because nothing depends on it.
export default function PastTournaments({ state }: { state: TournamentsState }) {
  if (state.status !== 'ready' || state.tournaments.length === 0) return null;

  return (
    <section aria-labelledby="past-title" className="space-y-4">
      <h2 id="past-title" className="text-2xl font-bold">
        Past <span className="text-gold">tournaments</span>
      </h2>
      <ul className="divide-y divide-white/10 bg-surface">
        {state.tournaments.map((item) => (
          <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
            <Link
              to={`/tournaments/${item.id}`}
              className="font-display text-lg font-bold hover:text-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold"
            >
              {item.name}
            </Link>
            <span className="text-sm text-ink-muted">
              {`${item.game_name} · ${formatDate(item.start_date)}`}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
