import { useCountdown } from '../../../hooks/useCountdown';
import { MyRegistration } from '../../../types/tournaments';
import { formatDate } from '../../../utils/formatDate';
import LinkButton from '../Links/LinkButton';

function Countdown({ startDate }: { startDate: string }) {
  const left = useCountdown(startDate);
  return (
    <p className="font-display text-3xl font-bold text-gold">
      {`${left.days}d ${String(left.hours).padStart(2, '0')}h ${String(left.minutes).padStart(2, '0')}m`}
    </p>
  );
}

// The next tournament one of my teams is registered for.
export default function NextTournament({ next }: { next: MyRegistration | null }) {
  return (
    <section aria-labelledby="next-title" className="cut-corners space-y-3 bg-surface p-6">
      <h2 id="next-title" className="font-display text-xl font-bold">
        Next tournament
      </h2>
      {next ? (
        <>
          <p className="font-display text-2xl font-bold normal-case">{next.tournament_name}</p>
          <p className="text-sm text-ink-muted">{`${next.team_name} · ${formatDate(next.start_date)}`}</p>
          <Countdown startDate={next.start_date} />
          <LinkButton to={`/tournaments/${next.tournament_id}`} variant="primaryOutline">
            View tournament
          </LinkButton>
        </>
      ) : (
        <>
          <p className="text-ink-muted">None of your teams is registered for a tournament yet.</p>
          <LinkButton to="/tournaments">Browse tournaments</LinkButton>
        </>
      )}
    </section>
  );
}
