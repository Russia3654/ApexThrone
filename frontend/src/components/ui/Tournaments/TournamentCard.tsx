import { Link } from 'react-router-dom';
import { TournamentSummary } from '../../../types/tournaments';
import { formatDate } from '../../../utils/formatDate';
import { gameBanner } from '../../../utils/gameBanner';
import SlotsBar from './SlotsBar';
import SlotsChip from './SlotsChip';

export default function TournamentCard({ tournament }: { tournament: TournamentSummary }) {
  const [year, month, day] = tournament.start_date.split('-').map(Number);
  const shortMonth = new Date(year, month - 1, day).toLocaleDateString('en-GB', {
    month: 'short',
  });

  return (
    <li className="cut-corners lift overflow-hidden border-t-2 border-gold bg-surface">
      <img
        src={gameBanner(tournament.game_name)}
        alt=""
        className="aspect-[2/1] w-full object-cover"
      />
      <div className="flex flex-col gap-3 p-4">
        <div className="flex items-center gap-4">
          <div
            aria-hidden="true"
            className="min-w-[4rem] text-center font-display text-4xl font-bold leading-none text-gold"
          >
            {day}
            <span className="block text-sm uppercase tracking-widest text-ink">{shortMonth}</span>
          </div>
          <div className="flex flex-col gap-1">
            <h3 className="font-display text-xl font-bold text-ink">
              <Link
                to={`/tournaments/${tournament.id}`}
                className="hover:text-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold"
              >
                {tournament.name}
              </Link>
            </h3>
            <p className="text-gold">{tournament.game_name}</p>
            <p className="text-sm text-ink-muted">{formatDate(tournament.start_date)}</p>
          </div>
        </div>
        <SlotsBar registered={tournament.registered_count} max={tournament.max_teams} />
        <div className="flex items-center justify-between">
          <p className="text-ink-muted">
            {`${tournament.registered_count} / ${tournament.max_teams} teams`}
          </p>
          <SlotsChip registered={tournament.registered_count} max={tournament.max_teams} />
        </div>
      </div>
    </li>
  );
}
