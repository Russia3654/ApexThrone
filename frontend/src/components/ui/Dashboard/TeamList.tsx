import { MyTeamsState } from '../../../hooks/useMyTeams';
import StateMessage from '../Content/StateMessage';
import TeamCard from './TeamCard';

export default function TeamList({ state }: { state: MyTeamsState }) {
  if (state.status === 'loading') {
    return <StateMessage kind="loading" label="Loading your teams..." cards={2} />;
  }
  if (state.status === 'error') {
    return <StateMessage kind="error" message={state.message} />;
  }
  if (state.teams.length === 0) {
    return (
      <StateMessage
        kind="empty"
        title="No team yet"
        text="You are not in a team yet. Create one, or ask your captain for an invite link."
      />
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
