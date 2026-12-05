import { useState } from 'react';
import { AdminTeam, TeamDecision } from '../../../types/teams';
import { TEAM_STATUS_LABELS } from '../../../utils/teamStatus';
import Button from '../Buttons/Button';

const CELL = 'px-4 py-3';

type AdminTeamRowProps = {
  team: AdminTeam;
  busy: boolean;
  onDecide: (id: number, decision: TeamDecision) => void;
};

export default function AdminTeamRow({ team, busy, onDecide }: AdminTeamRowProps) {
  const [confirming, setConfirming] = useState(false);

  const handleApprove = () => {
    setConfirming(false);
    onDecide(team.id, 'approved');
  };

  // the first click asks, the second click rejects
  const handleReject = () => {
    if (!confirming) {
      setConfirming(true);
      return;
    }
    setConfirming(false);
    onDecide(team.id, 'rejected');
  };

  return (
    <tr className="border-t border-surface-2 hover:bg-surface">
      <th scope="row" className={`${CELL} font-normal`}>
        {team.name}
      </th>
      <td className={CELL}>{team.game_name}</td>
      <td className={CELL}>{team.owner}</td>
      <td className={CELL}>{TEAM_STATUS_LABELS[team.status]}</td>
      <td className={CELL}>
        <div className="flex gap-2">
          {team.status !== 'approved' && (
            <Button
              small
              variant="primaryOutline"
              label={`Approve ${team.name}`}
              disabled={busy}
              onClick={handleApprove}
            >
              Approve
            </Button>
          )}
          {team.status !== 'rejected' && (
            <Button
              small
              variant="dangerOutline"
              label={confirming ? `Confirm reject ${team.name}` : `Reject ${team.name}`}
              disabled={busy}
              onClick={handleReject}
            >
              {confirming ? 'Confirm' : 'Reject'}
            </Button>
          )}
          {confirming && (
            <Button
              small
              label={`Cancel rejecting ${team.name}`}
              onClick={() => setConfirming(false)}
            >
              Cancel
            </Button>
          )}
        </div>
        <span role="status" className="sr-only">
          {confirming ? `Confirm to reject ${team.name}` : ''}
        </span>
      </td>
    </tr>
  );
}
