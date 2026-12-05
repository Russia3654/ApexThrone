import { useEffect, useState } from 'react';
import { ApiError } from '../api/client';
import { getTeamMembers } from '../api/teamsApi';
import { TeamMember } from '../types/teams';
import { SESSION_EXPIRED } from '../utils/messages';

export type TeamMembersState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; members: TeamMember[] };

function messageFor(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 401) return SESSION_EXPIRED;
    if (error.status === 403) return 'You are not a member of this team.';
    if (error.status === 404) return 'This team no longer exists.';
  }
  return 'The players could not be loaded.';
}

export function useTeamMembers(teamID: number): TeamMembersState {
  const [state, setState] = useState<TeamMembersState>({ status: 'loading' });

  useEffect(() => {
    let active = true;
    getTeamMembers(teamID)
      .then((members) => {
        if (active) setState({ status: 'ready', members });
      })
      .catch((error: unknown) => {
        if (active) setState({ status: 'error', message: messageFor(error) });
      });
    return () => {
      active = false;
    };
  }, [teamID]);

  return state;
}
