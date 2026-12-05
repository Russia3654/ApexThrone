import { formatDate } from '../../../utils/formatDate';
import { TournamentStats } from '../../../utils/tournamentStats';

export default function TournamentStatsStrip({ stats }: { stats: TournamentStats }) {
  const items = [
    { value: String(stats.open), label: 'Open now' },
    { value: String(stats.teams), label: 'Teams registered' },
    { value: stats.nextStart ? formatDate(stats.nextStart) : '-', label: 'Next start' },
    { value: String(stats.games), label: 'Games' },
  ];

  return (
    <dl className="cut-corners grid grid-cols-2 border border-white/10 bg-surface/70 md:grid-cols-4">
      {items.map((item) => (
        <div key={item.label} className="px-6 py-4 md:border-r md:border-white/10 md:last:border-0">
          <dd className="font-display text-2xl font-bold leading-none text-gold md:text-3xl">
            {item.value}
          </dd>
          <dt className="mt-1 text-sm uppercase tracking-widest text-ink-muted">{item.label}</dt>
        </div>
      ))}
    </dl>
  );
}
