import { TeamStatus } from '../types/teams';

export const TEAM_STATUS_LABELS: Record<TeamStatus, string> = {
  pending: 'Waiting for admin approval',
  approved: 'Approved',
  rejected: 'Rejected',
};
