import { MyTeamsState } from '../../../hooks/useMyTeams';
import TeamCard from './TeamCard';

export default function TeamList({ state }: { state: MyTeamsState }) {
  if (state.status === 'loading') {
    return (
      <p role="status" className="text-ink-muted">
        Loading your teams...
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
  if (state.teams.length === 0) {
    return (
      <p className="text-ink-muted">
        You are not in a team yet. Create one, or ask your captain for an invite link.
      </p>
    );
  }
  return (
    <ul className="grid gap-4">
      {state.teams.map((team) => (
        <TeamCard key={team.id} team={team} />
      ))}
    </ul>
  );
}
