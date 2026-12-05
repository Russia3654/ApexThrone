import { TeamMembersState } from '../../../hooks/useTeamMembers';
import StatusChip from './StatusChip';

export default function MemberList({ state }: { state: TeamMembersState }) {
  if (state.status === 'loading') {
    return (
      <p role="status" className="text-sm text-ink-muted">
        Loading the players...
      </p>
    );
  }
  if (state.status === 'error') {
    return (
      <p role="alert" className="text-sm text-crimson">
        {state.message}
      </p>
    );
  }
  if (state.members.length === 0) {
    return <p className="text-sm text-ink-muted">This team has no players yet.</p>;
  }
  return (
    <ul className="flex flex-col gap-2">
      {state.members.map((member) => (
        <li key={member.id} className="flex items-center justify-between gap-3 bg-bg px-3 py-2">
          <span>
            {member.label !== null ? (
              <>
                {member.label} <span className="text-ink-muted">{`(${member.username})`}</span>
              </>
            ) : (
              member.username
            )}
          </span>
          <StatusChip status={member.role === 'captain' ? 'pending' : 'approved'}>
            {member.role}
          </StatusChip>
        </li>
      ))}
    </ul>
  );
}
