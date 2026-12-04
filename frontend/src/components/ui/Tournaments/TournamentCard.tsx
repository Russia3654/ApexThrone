import { Link } from 'react-router-dom';
import { TournamentSummary } from '../../../types/tournaments';
import { formatDate } from '../../../utils/formatDate';

export default function TournamentCard({ tournament }: { tournament: TournamentSummary }) {
  const full = tournament.registered_count >= tournament.max_teams;

  return (
    <li className="cut-corners flex flex-col gap-2 border border-surface-2 bg-surface p-5">
      <h3 className="font-display text-xl font-bold text-ink">
        <Link
          to={`/tournaments/${tournament.id}`}
          className="hover:text-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold"
        >
          {tournament.name}
        </Link>
      </h3>
      <p className="text-gold">{tournament.game_name}</p>
      <p className="text-ink-muted">{formatDate(tournament.start_date)}</p>
      <p className="text-ink-muted">
        {`${tournament.registered_count} / ${tournament.max_teams} teams`}
        {full && <span className="ml-2 font-bold text-crimson">Full</span>}
      </p>
    </li>
  );
}
