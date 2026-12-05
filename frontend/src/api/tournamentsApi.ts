import {
  PublicTournament,
  PublicTournamentResponse,
  TournamentsResponse,
  TournamentSummary,
} from '../types/tournaments';
import { apiGet, apiPost } from './client';

export async function getTournaments(): Promise<TournamentSummary[]> {
  const { tournaments } = await apiGet<TournamentsResponse>('/tournaments');
  return tournaments;
}

export async function getTournament(id: number): Promise<PublicTournament> {
  const { tournament } = await apiGet<PublicTournamentResponse>(`/tournament?id=${id}`);
  return tournament;
}

export async function registerTeam(tournamentID: number, teamID: number): Promise<void> {
  await apiPost('/user/tournament/register', { tournament_ID: tournamentID, team_ID: teamID });
}
