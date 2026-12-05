export type User = { id: number; username: string };
export type UserResponse = { user: User };

export type Game = { id: number; name: string; team_size: number };
export type GamesResponse = { games: Game[] };

export type TeamDecision = 'approved' | 'rejected';
export type TeamStatus = 'pending' | TeamDecision;
export type TeamRole = 'captain' | 'player';

export type TeamInput = { name: string; game_ID: number };
export type CreatedTeam = TeamInput & { id: number; status: TeamStatus };
export type CreatedTeamResponse = { team: CreatedTeam };

type TeamSummary = { id: number; name: string; status: TeamStatus };
export type MyTeam = TeamSummary & {
  game_ID: number;
  game_name: string;
  team_size: number;
  role: TeamRole;
};
// label: the name the captain gave in the invitation; null for the captain and for old rows
export type TeamMember = { id: number; username: string; role: TeamRole; label: string | null };
export type TeamMembersResponse = {
  team: TeamSummary & { game_name: string };
  members: TeamMember[];
};
export type MyTeamsResponse = { teams: MyTeam[] };

export type AdminTeam = TeamSummary & { game_name: string; owner: string };
export type AdminTeamsResponse = { teams: AdminTeam[] };
export type TeamStatusResponse = { team: TeamSummary };
