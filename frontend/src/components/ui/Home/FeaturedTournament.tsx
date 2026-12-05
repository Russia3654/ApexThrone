import { useCountdown } from '../../../hooks/useCountdown';
import { TournamentSummary } from '../../../types/tournaments';
import { formatDate } from '../../../utils/formatDate';
import { gameBanner } from '../../../utils/gameBanner';
import LinkButton from '../Links/LinkButton';
import SlotsBar from '../Tournaments/SlotsBar';
import SlotsChip from '../Tournaments/SlotsChip';

const UNITS = ['days', 'hours', 'minutes', 'seconds'] as const;

// The next tournament, big, with a countdown to its start day.
export default function FeaturedTournament({ tournament }: { tournament: TournamentSummary }) {
  const left = useCountdown(tournament.start_date);

  return (
    <article className="cut-corners grid overflow-hidden bg-surface md:grid-cols-[1.3fr_1fr]">
      <div className="relative min-h-[240px]">
        <img
          src={gameBanner(tournament.game_name)}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-surface"
        />
      </div>
      <div className="flex flex-col items-start gap-4 p-8">
        <SlotsChip registered={tournament.registered_count} max={tournament.max_teams} />
        <h3 className="text-4xl font-bold leading-none">{tournament.name}</h3>
        <p className="text-ink-muted">{`${tournament.game_name} · ${formatDate(tournament.start_date)}`}</p>
        <dl className="flex gap-2">
          {UNITS.map((unit) => (
            <div
              key={unit}
              className="min-w-[4.25rem] border border-white/10 bg-bg px-3 py-2 text-center"
            >
              <dd className="font-display text-3xl font-bold leading-none text-gold">
                {String(left[unit]).padStart(2, '0')}
              </dd>
              <dt className="text-[11px] uppercase tracking-widest text-ink-muted">{unit}</dt>
            </div>
          ))}
        </dl>
        <div className="w-full space-y-1">
          <p className="text-sm text-ink-muted">{`${tournament.registered_count} / ${tournament.max_teams} teams`}</p>
          <SlotsBar registered={tournament.registered_count} max={tournament.max_teams} />
        </div>
        <LinkButton to={`/tournaments/${tournament.id}`}>View tournament</LinkButton>
      </div>
    </article>
  );
}
