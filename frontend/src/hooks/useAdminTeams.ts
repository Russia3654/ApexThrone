import { useEffect, useState } from 'react';
import { ApiError } from '../api/client';
import { getAdminTeams, setTeamStatus } from '../api/teamsApi';
import { AdminTeam, TeamDecision } from '../types/teams';
import { SESSION_EXPIRED } from '../utils/messages';

export type AdminTeamsState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; teams: AdminTeam[] };

function readable(error: unknown, fallback: string): string {
  return error instanceof ApiError && error.status === 401 ? SESSION_EXPIRED : fallback;
}

export function useAdminTeams() {
  const [state, setState] = useState<AdminTeamsState>({ status: 'loading' });
  const [version, setVersion] = useState(0);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getAdminTeams()
      .then((teams) => {
        if (active) setState({ status: 'ready', teams });
      })
      .catch((error: unknown) => {
        if (active) {
          setState({ status: 'error', message: readable(error, 'The teams could not be loaded.') });
        }
      });
    return () => {
      active = false;
    };
  }, [version]);

  const decide = async (id: number, decision: TeamDecision) => {
    if (busyId !== null) return;
    setBusyId(id);
    setActionError(null);
    try {
      await setTeamStatus(id, decision);
      setVersion((current) => current + 1);
    } catch (error) {
      const fallback =
        error instanceof ApiError ? error.message : 'The server could not be reached.';
      setActionError(readable(error, fallback));
    }
    setBusyId(null);
  };

  return { state, busyId, actionError, decide };
}
