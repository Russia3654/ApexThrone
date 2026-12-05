import {
  MyRegistration,
  MyRegistrationsResponse,
  PublicTournament,
  PublicTournamentResponse,
  TournamentsResponse,
  TournamentSummary,
} from '../types/tournaments';
import { apiGet, apiPost } from './client';

// past = true asks for the tournaments that already started, newest first.
export async function getTournaments(past = false): Promise<TournamentSummary[]> {
  const { tournaments } = await apiGet<TournamentsResponse>(
    past ? '/tournaments?past=1' : '/tournaments',
  );
  return tournaments;
}

export async function getTournament(id: number): Promise<PublicTournament> {
  const { tournament } = await apiGet<PublicTournamentResponse>(`/tournament?id=${id}`);
  return tournament;
}

export async function registerTeam(tournamentID: number, teamID: number): Promise<void> {
  await apiPost('/user/tournament/register', { tournament_ID: tournamentID, team_ID: teamID });
}

export async function getMyRegistrations(): Promise<MyRegistration[]> {
  const { registrations } = await apiGet<MyRegistrationsResponse>('/user/tournaments');
  return registrations;
}
