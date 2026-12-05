import {
  AdminTeam,
  AdminTeamsResponse,
  CreatedTeam,
  CreatedTeamResponse,
  Game,
  GamesResponse,
  MyTeam,
  MyTeamsResponse,
  TeamDecision,
  TeamMember,
  TeamMembersResponse,
  TeamInput,
  TeamStatusResponse,
} from '../types/teams';
import { apiGet, apiPost } from './client';

export async function getGames(): Promise<Game[]> {
  const { games } = await apiGet<GamesResponse>('/games');
  return games;
}

export async function getMyTeams(): Promise<MyTeam[]> {
  const { teams } = await apiGet<MyTeamsResponse>('/user/teams');
  return teams;
}

export async function getTeamMembers(id: number): Promise<TeamMember[]> {
  const { members } = await apiGet<TeamMembersResponse>(`/user/team?id=${id}`);
  return members;
}

export async function createTeam(input: TeamInput): Promise<CreatedTeam> {
  const { team } = await apiPost<CreatedTeamResponse>('/user/teams', input);
  return team;
}

export async function getAdminTeams(): Promise<AdminTeam[]> {
  const { teams } = await apiGet<AdminTeamsResponse>('/admin/teams');
  return teams;
}

export async function setTeamStatus(
  id: number,
  status: TeamDecision,
): Promise<TeamStatusResponse['team']> {
  const { team } = await apiPost<TeamStatusResponse>(`/admin/team/status?id=${id}`, { status });
  return team;
}
