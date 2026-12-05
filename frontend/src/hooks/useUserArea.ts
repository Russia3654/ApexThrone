import { useOutletContext } from 'react-router-dom';
import { MyRegistrationsState } from './useMyRegistrations';
import { MyTeamsState } from './useMyTeams';

// What UserLayout loads once and hands to every page of the user area.
export type UserAreaContext = {
  teams: { state: MyTeamsState; reload: () => void };
  registrations: MyRegistrationsState;
};

export function useUserArea(): UserAreaContext {
  return useOutletContext<UserAreaContext>();
}
