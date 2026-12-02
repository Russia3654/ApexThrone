export type CreatedInvitation = { id: number; label: string; expires_at: string; token: string };
export type CreatedInvitationResponse = { invitation: CreatedInvitation };

export type InvitationPreview = {
  team_name: string;
  game_name: string;
  label: string;
  expires_at: string;
};
export type InvitationPreviewResponse = { invitation: InvitationPreview };

export type JoinedTeam = { id: number; name: string };
export type JoinedTeamResponse = { team: JoinedTeam };
