import { useTeamForm } from '../../../hooks/useTeamForm';
import Button from '../Buttons/Button';
import SelectField from './SelectField';
import TextField from './TextField';

export default function TeamForm({ form }: { form: ReturnType<typeof useTeamForm> }) {
  const { load, values, error, saving, handleChange, handleSubmit } = form;

  if (load.status === 'loading') {
    return (
      <p role="status" className="text-ink-muted">
        Loading games...
      </p>
    );
  }
  if (load.status === 'error') {
    return (
      <p role="alert" className="text-crimson">
        {load.message}
      </p>
    );
  }
  if (load.gameOptions.length === 0) {
    return <p className="text-ink-muted">No games are available yet.</p>;
  }
  return (
    <form onSubmit={handleSubmit} noValidate className="flex w-full max-w-sm flex-col gap-4">
      <TextField
        label="Team name"
        name="name"
        maxLength={50}
        value={values.name}
        onChange={handleChange}
      />
      <SelectField
        label="Game"
        name="game_ID"
        options={load.gameOptions}
        value={values.game_ID}
        onChange={handleChange}
      />
      {error && (
        <p role="alert" className="text-sm text-crimson">
          {error}
        </p>
      )}
      <Button type="submit" disabled={saving}>
        {saving ? 'Creating...' : 'Create team'}
      </Button>
    </form>
  );
}
