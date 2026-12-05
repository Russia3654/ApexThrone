import { AdminTournamentSummary } from '../../../types/tournaments';
import { formatDate } from '../../../utils/formatDate';
import RowActions from './RowActions';

const CELL = 'px-4 py-3';

export default function AdminTournamentRow({ tournament }: { tournament: AdminTournamentSummary }) {
  const base = `/admin/tournaments/${tournament.id}`;

  return (
    <tr className="border-t border-surface-2 hover:bg-surface">
      <th scope="row" className={`${CELL} font-normal`}>
        {tournament.name}
      </th>
      <td className={CELL}>{tournament.game_name}</td>
      <td className={CELL}>{formatDate(tournament.start_date)}</td>
      <td className={CELL}>{`${tournament.registered_count} / ${tournament.max_teams}`}</td>
      <td className={CELL}>{tournament.status}</td>
      <td className={CELL}>
        <RowActions name={tournament.name} editTo={`${base}/edit`} deleteTo={`${base}/delete`} />
      </td>
    </tr>
  );
}
