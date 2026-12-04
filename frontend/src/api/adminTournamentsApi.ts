import {
  AdminTournamentsResponse,
  AdminTournamentSummary,
  Tournament,
  TournamentInput,
  TournamentResponse,
} from '../types/tournaments';
import { apiGet, apiPost } from './client';

export async function listAdminTournaments(): Promise<AdminTournamentSummary[]> {
  const { tournaments } = await apiGet<AdminTournamentsResponse>('/admin/tournaments');
  return tournaments;
}

export async function getAdminTournament(id: number): Promise<Tournament> {
  const { tournament } = await apiGet<TournamentResponse>(`/admin/tournament?id=${id}`);
  return tournament;
}

export async function createTournament(input: TournamentInput): Promise<Tournament> {
  const { tournament } = await apiPost<TournamentResponse>('/admin/tournaments', input);
  return tournament;
}

export async function updateTournament(id: number, input: TournamentInput): Promise<Tournament> {
  const { tournament } = await apiPost<TournamentResponse>(
    `/admin/tournament/update?id=${id}`,
    input,
  );
  return tournament;
}

export async function deleteTournament(id: number): Promise<void> {
  await apiPost(`/admin/tournament/delete?id=${id}`);
}
