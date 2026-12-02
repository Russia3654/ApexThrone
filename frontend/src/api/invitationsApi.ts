import {
  CreatedInvitation,
  CreatedInvitationResponse,
  InvitationPreview,
  InvitationPreviewResponse,
  JoinedTeam,
  JoinedTeamResponse,
} from '../types/invitations';
import { apiGet, apiPost } from './client';

export async function createInvitation(teamID: number, label: string): Promise<CreatedInvitation> {
  const { invitation } = await apiPost<CreatedInvitationResponse>('/user/invitations', {
    team_ID: teamID,
    label,
  });
  return invitation;
}

export async function getInvitation(token: string): Promise<InvitationPreview> {
  const { invitation } = await apiGet<InvitationPreviewResponse>(
    `/invitations?token=${encodeURIComponent(token)}`,
  );
  return invitation;
}

export async function acceptInvitation(token: string): Promise<JoinedTeam> {
  const { team } = await apiPost<JoinedTeamResponse>('/user/invitations/accept', { token });
  return team;
}
