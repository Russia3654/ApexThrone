import { MyTeam } from '../types/teams';

export function registrableTeams(teams: MyTeam[], gameID: number): MyTeam[] {
  return teams.filter(
    (team) => team.role === 'captain' && team.status === 'approved' && team.game_ID === gameID,
  );
}
