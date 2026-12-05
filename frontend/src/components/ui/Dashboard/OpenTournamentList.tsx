import { OpenTournament } from '../../../utils/userOverview';
import { formatDate } from '../../../utils/formatDate';
import LinkButton from '../Links/LinkButton';

export default function OpenTournamentList({ items }: { items: OpenTournament[] }) {
  return (
    <ul className="grid gap-3">
      {items.map(({ tournament, teams }) => (
        <li
          key={tournament.id}
          className="cut-corners flex flex-wrap items-center justify-between gap-4 bg-surface p-4"
        >
          <div>
            <h3 className="font-display text-xl font-bold normal-case">{tournament.name}</h3>
            <p className="text-sm text-ink-muted">
              {`${tournament.game_name} · ${formatDate(tournament.start_date)} · for ${teams.map((team) => team.name).join(', ')}`}
            </p>
          </div>
          <LinkButton to={`/tournaments/${tournament.id}`} variant="primaryOutline">
            Register
          </LinkButton>
        </li>
      ))}
    </ul>
  );
}
