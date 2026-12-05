import { MyTeam } from '../types/teams';

export type TeamCounts = { total: number; approved: number; pending: number };

export function teamCounts(teams: MyTeam[]): TeamCounts {
  return {
    total: teams.length,
    approved: teams.filter((team) => team.status === 'approved').length,
    pending: teams.filter((team) => team.status === 'pending').length,
  };
}
