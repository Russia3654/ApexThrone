import { TournamentState } from '../../../hooks/useTournament';
import { formatDate } from '../../../utils/formatDate';

export default function TournamentDetails({ state }: { state: TournamentState }) {
  if (state.status === 'loading') {
    return (
      <p role="status" className="text-ink-muted">
        Loading tournament...
      </p>
    );
  }
  if (state.status === 'error') {
    return (
      <p role="alert" className="text-crimson">
        {state.message}
      </p>
    );
  }

  const { tournament } = state;
  const full = tournament.registered_count >= tournament.max_teams;

  return (
    <article className="flex flex-col gap-3">
      <h1 className="font-display text-3xl font-bold uppercase tracking-widest text-gold">
        {tournament.name}
      </h1>
      <p className="text-gold">{tournament.game_name}</p>
      <p className="text-ink-muted">{formatDate(tournament.start_date)}</p>
      <p className="text-ink-muted">
        {`${tournament.registered_count} / ${tournament.max_teams} teams`}
        {full && <span className="ml-2 font-bold text-crimson">Full</span>}
      </p>
      {tournament.description !== '' && (
        <p className="whitespace-pre-line text-ink">{tournament.description}</p>
      )}
    </article>
  );
}
