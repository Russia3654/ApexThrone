import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import { ApiError } from '../api/client';
import { createTeam, getGames } from '../api/teamsApi';

type GamesState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; gameOptions: { value: string; label: string }[] };

export function useTeamForm(onCreated: () => void) {
  const [load, setLoad] = useState<GamesState>({ status: 'loading' });
  const [values, setValues] = useState({ name: '', game_ID: '' });
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    getGames()
      .then((games) => {
        if (!active) return;
        const gameOptions = games.map((game) => ({
          value: String(game.id),
          label: `${game.name} (${game.team_size} players)`,
        }));
        setValues((current) => ({ ...current, game_ID: gameOptions[0]?.value ?? '' }));
        setLoad({ status: 'ready', gameOptions });
      })
      .catch(() => {
        if (active) setLoad({ status: 'error', message: 'The games could not be loaded.' });
      });
    return () => {
      active = false;
    };
  }, []);

  const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving) return;
    const name = values.name.trim();
    if (name.length < 3 || name.length > 50) {
      setError('Team name: 3 to 50 characters.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await createTeam({ name, game_ID: Number(values.game_ID) });
      setValues((current) => ({ ...current, name: '' }));
      onCreated();
    } catch (failure) {
      setError(failure instanceof ApiError ? failure.message : 'The server could not be reached.');
    }
    setSaving(false);
  };

  return { load, values, error, saving, handleChange, handleSubmit };
}
