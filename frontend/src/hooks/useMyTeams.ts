import { useEffect, useState } from 'react';
import { ApiError } from '../api/client';
import { getMyTeams } from '../api/teamsApi';
import { MyTeam } from '../types/teams';
import { SESSION_EXPIRED } from '../utils/messages';

export type MyTeamsState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; teams: MyTeam[] };

export function useMyTeams() {
  const [state, setState] = useState<MyTeamsState>({ status: 'loading' });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let active = true;
    getMyTeams()
      .then((teams) => {
        if (active) setState({ status: 'ready', teams });
      })
      .catch((error: unknown) => {
        if (!active) return;
        const expired = error instanceof ApiError && error.status === 401;
        const message = expired ? SESSION_EXPIRED : 'Your teams could not be loaded.';
        setState({ status: 'error', message });
      });
    return () => {
      active = false;
    };
  }, [version]);

  // changing the version runs the effect again
  const reload = () => setVersion((current) => current + 1);

  return { state, reload };
}
