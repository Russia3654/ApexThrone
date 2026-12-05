import { ChangeEvent, FormEvent } from 'react';
import { TournamentFormValues } from '../../../types/forms';
import ErrorBanner from '../Dashboard/ErrorBanner';
import FormCard from '../Dashboard/FormCard';
import Button from '../Buttons/Button';
import SelectField from './SelectField';
import TextAreaField from './TextAreaField';
import TextField from './TextField';

type TournamentFormProps = {
  values: TournamentFormValues;
  gameOptions: { value: string; label: string }[];
  error: string | null;
  saving: boolean;
  onChange: (
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

export default function TournamentForm(props: TournamentFormProps) {
  const { values, gameOptions, error, saving, onChange, onSubmit } = props;

  return (
    <FormCard>
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        <TextField
          label="Name"
          name="name"
          value={values.name}
          onChange={onChange}
          maxLength={100}
        />
        <SelectField
          label="Game"
          name="game_ID"
          value={values.game_ID}
          onChange={onChange}
          options={gameOptions}
        />
        <TextAreaField
          label="Description"
          name="description"
          value={values.description}
          onChange={onChange}
          maxLength={2000}
        />
        <TextField
          label="Start date"
          name="start_date"
          type="date"
          value={values.start_date}
          onChange={onChange}
        />
        <TextField
          label="Maximum teams"
          name="max_teams"
          type="number"
          value={values.max_teams}
          onChange={onChange}
        />
        <SelectField
          label="Status"
          name="status"
          value={values.status}
          onChange={onChange}
          options={['draft', 'published', 'finished']}
        />
        {error && <ErrorBanner message={error} />}
        <Button type="submit" disabled={saving}>
          {saving ? 'Saving...' : 'Save'}
        </Button>
      </form>
    </FormCard>
  );
}
