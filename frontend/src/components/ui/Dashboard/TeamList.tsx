import { MyTeamsState } from '../../../hooks/useMyTeams';
import { gameBanner } from '../../../utils/gameBanner';
import { TEAM_STATUS_LABELS } from '../../../utils/teamStatus';
import InviteForm from '../Forms/InviteForm';
import StatusChip from './StatusChip';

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
        <li key={team.id} className="cut-corners flex overflow-hidden bg-surface">
          <img
            src={gameBanner(team.game_name)}
            alt=""
            className="hidden w-36 shrink-0 object-cover sm:block"
          />
          <div className="flex min-w-0 flex-1 flex-col gap-2 p-4">
            <h3 className="font-display text-xl font-bold normal-case">{team.name}</h3>
            <p className="text-sm text-ink-muted">
              {`${team.game_name}, ${team.team_size} players, you are ${team.role}`}
            </p>
            <p>
              <StatusChip status={team.status}>{TEAM_STATUS_LABELS[team.status]}</StatusChip>
            </p>
            {team.role === 'captain' && team.status === 'approved' && (
              <InviteForm teamID={team.id} />
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
