import { TournamentState } from '../../../hooks/useTournament';
import { formatDate } from '../../../utils/formatDate';
import { gameBanner } from '../../../utils/gameBanner';
import { isPastDate } from '../../../utils/localDate';
import { splitAccent } from '../../../utils/splitAccent';
import StateMessage from '../Content/StateMessage';
import ParticipantList from './ParticipantList';
import SlotsBar from './SlotsBar';
import SlotsChip from './SlotsChip';

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="cut-corners bg-surface p-4">
      <p className="font-display text-xl font-bold text-gold">{value}</p>
      <p className="text-xs uppercase tracking-widest text-ink-muted">{label}</p>
    </div>
  );
}

export default function TournamentDetails({ state }: { state: TournamentState }) {
  if (state.status === 'loading') {
    return <StateMessage kind="loading" label="Loading tournament..." cards={1} />;
  }
  if (state.status === 'error') {
    return <StateMessage kind="error" message={state.message} />;
  }

  const { tournament } = state;
  const [start, accent] = splitAccent(tournament.name);
  const finished = isPastDate(tournament.start_date);

  return (
    <article className="flex flex-col gap-6">
      <header
        className="cut-corners relative flex min-h-[200px] flex-col justify-end gap-2 overflow-hidden bg-surface bg-cover bg-center p-6"
        style={{ backgroundImage: `url(${gameBanner(tournament.game_name)})` }}
      >
        {/* dark overlay: keeps the title readable */}
        <div
          className="absolute inset-0 bg-gradient-to-t from-bg via-bg/60 to-transparent"
          aria-hidden
        />
        <div className="relative">
          <SlotsChip
            registered={tournament.registered_count}
            max={tournament.max_teams}
            finished={finished}
          />
        </div>
        <h1 className="relative font-display text-3xl font-bold uppercase tracking-wider">
          {start && `${start} `}
          <span className="text-gold">{accent}</span>
        </h1>
      </header>
      <div className="grid gap-3 sm:grid-cols-3">
        <Fact label="Date" value={formatDate(tournament.start_date)} />
        <Fact label="Game" value={tournament.game_name} />
        <Fact
          label="Teams"
          value={`${tournament.registered_count} / ${tournament.max_teams} teams`}
        />
      </div>
      <SlotsBar registered={tournament.registered_count} max={tournament.max_teams} />
      {tournament.description !== '' && (
        <section className="cut-corners relative bg-surface p-6 pl-7 before:absolute before:inset-y-0 before:left-0 before:w-1 before:bg-gold">
          <p className="whitespace-pre-line text-ink-muted">{tournament.description}</p>
        </section>
      )}
      <ParticipantList teams={tournament.teams} max={tournament.max_teams} finished={finished} />
    </article>
  );
}
