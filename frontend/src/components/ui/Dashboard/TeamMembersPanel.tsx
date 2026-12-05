import { useTeamMembers } from '../../../hooks/useTeamMembers';
import MemberList from './MemberList';

// Mounted only while a team card is open, so the players are fetched on demand.
export default function TeamMembersPanel({ teamID }: { teamID: number }) {
  const state = useTeamMembers(teamID);
  return <MemberList state={state} />;
}
