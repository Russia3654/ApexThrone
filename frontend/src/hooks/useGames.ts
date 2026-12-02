import { useEffect, useState } from 'react';
import { getGames } from '../api/teamsApi';
import { Game } from '../types/teams';

export type GamesState =
  { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; games: Game[] };

export function useGames(): GamesState {
  const [state, setState] = useState<GamesState>({ status: 'loading' });

  useEffect(() => {
    let active = true;
    getGames()
      .then((games) => {
        if (active) setState({ status: 'ready', games });
      })
      .catch(() => {
        if (active) setState({ status: 'error', message: 'The games could not be loaded.' });
      });
    return () => {
      active = false;
    };
  }, []);

  return state;
}
