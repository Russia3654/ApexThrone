import { useState } from 'react';
import { MyTeam } from '../../../types/teams';
import { gameBanner } from '../../../utils/gameBanner';
import { TEAM_STATUS_LABELS } from '../../../utils/teamStatus';
import InviteForm from '../Forms/InviteForm';
import StatusChip from './StatusChip';
import TeamMembersPanel from './TeamMembersPanel';

export default function TeamCard({ team }: { team: MyTeam }) {
  const [open, setOpen] = useState(false);
  const panelID = `team-players-${team.id}`;

  return (
    <li className="cut-corners flex overflow-hidden bg-surface">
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
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelID}
          aria-label={`${open ? 'Hide' : 'Show'} players of ${team.name}`}
          onClick={() => setOpen((current) => !current)}
          className="self-start font-display text-sm font-bold uppercase tracking-wider text-cyan hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          {open ? 'Hide players' : 'Show players'}
        </button>
        <div id={panelID}>{open && <TeamMembersPanel teamID={team.id} />}</div>
        {team.role === 'captain' && team.status === 'approved' && <InviteForm teamID={team.id} />}
      </div>
    </li>
  );
}
