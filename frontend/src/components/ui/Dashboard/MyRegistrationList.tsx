import { Link } from 'react-router-dom';
import { MyRegistration } from '../../../types/tournaments';
import { formatDate } from '../../../utils/formatDate';
import { gameBanner } from '../../../utils/gameBanner';

export default function MyRegistrationList({ rows }: { rows: MyRegistration[] }) {
  return (
    <ul className="grid gap-3">
      {rows.map((row) => (
        <li
          key={`${row.tournament_id}-${row.team_id}`}
          className="cut-corners flex items-center gap-4 overflow-hidden bg-surface"
        >
          <img
            src={gameBanner(row.game_name)}
            alt=""
            className="hidden h-20 w-32 shrink-0 object-cover sm:block"
          />
          <div className="min-w-0 flex-1 py-3 pr-4 max-sm:pl-4">
            <h3 className="font-display text-xl font-bold normal-case">
              <Link
                to={`/tournaments/${row.tournament_id}`}
                className="hover:text-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold"
              >
                {row.tournament_name}
              </Link>
            </h3>
            <p className="text-sm text-ink-muted">
              {`${row.game_name} · ${row.team_name} · ${formatDate(row.start_date)}`}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
