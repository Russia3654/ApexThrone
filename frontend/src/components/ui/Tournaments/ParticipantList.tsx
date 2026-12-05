import { Participant } from '../../../types/tournaments';

export default function ParticipantList({ teams }: { teams: Participant[] }) {
  return (
    <section aria-labelledby="participants-title" className="flex flex-col gap-3">
      <h2 id="participants-title" className="font-display text-2xl font-bold uppercase">
        <span className="text-gold">Participants</span>
      </h2>
      {teams.length === 0 ? (
        <p className="text-ink-muted">No team has registered yet.</p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {teams.map((team, index) => (
            <li key={team.id} className="cut-corners flex items-center gap-4 bg-surface p-4">
              <span aria-hidden="true" className="font-display text-2xl font-bold text-gold">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="font-display text-lg font-bold">{team.name}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
