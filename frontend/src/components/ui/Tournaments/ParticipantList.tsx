import { Participant } from '../../../types/tournaments';

const MAX_OPEN_SLOTS = 1;

type ParticipantListProps = { teams: Participant[]; max: number; finished?: boolean };

export default function ParticipantList({ teams, max, finished = false }: ParticipantListProps) {
  // Empty placeholders show what is still free; just one, gone when the tournament is full
  // or over.
  const openSlots = finished ? 0 : Math.min(MAX_OPEN_SLOTS, Math.max(0, max - teams.length));
  return (
    <section aria-labelledby="participants-title" className="flex flex-col gap-3">
      <div className="flex items-baseline gap-3">
        <h2 id="participants-title" className="font-display text-xl font-bold uppercase">
          <span className="text-gold">Participants</span>
        </h2>
        <span className="text-ink-muted">{`${teams.length} / ${max}`}</span>
      </div>
      {teams.length === 0 ? (
        <p className="cut-corners bg-surface p-4 text-ink-muted">
          {finished ? 'No team took part.' : 'Be the first team to register.'}
        </p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {teams.map((team, index) => (
            <li key={team.id} className="cut-corners flex items-center gap-4 bg-surface p-4">
              <span aria-hidden="true" className="font-display text-xl font-bold text-gold">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="font-display text-xl font-bold">{team.name}</span>
            </li>
          ))}
          {Array.from({ length: openSlots }, (_, index) => (
            <li
              key={`open-${index}`}
              aria-hidden="true"
              className="cut-corners flex items-center gap-4 p-4 text-ink-muted opacity-70 ring-1 ring-white/10"
            >
              <span className="font-display text-xl font-bold">+</span>
              <span className="font-display text-xl">Open slot</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
