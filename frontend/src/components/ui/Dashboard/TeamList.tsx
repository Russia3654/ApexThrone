import { MyTeamsState } from '../../../hooks/useMyTeams';
import { TEAM_STATUS_LABELS } from '../../../utils/teamStatus';
import InviteForm from '../Forms/InviteForm';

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
    <ul className="grid gap-4 sm:grid-cols-2">
      {state.teams.map((team) => (
        <li key={team.id} className="border border-surface-2 bg-surface p-4">
          <h3 className="font-display text-xl font-bold normal-case text-gold">{team.name}</h3>
          <p className="text-sm text-ink-muted">
            {`${team.game_name}, ${team.team_size} players, you are ${team.role}`}
          </p>
          <p className="text-sm">{TEAM_STATUS_LABELS[team.status]}</p>
          {team.role === 'captain' && team.status === 'approved' && <InviteForm teamID={team.id} />}
        </li>
      ))}
    </ul>
  );
}
