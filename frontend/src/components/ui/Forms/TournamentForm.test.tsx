import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FormEvent } from 'react';
import { TournamentFormValues } from '../../../types/forms';
import TournamentForm from './TournamentForm';

const values: TournamentFormValues = {
  name: 'Spring Cup',
  game_ID: '2',
  description: 'Open to all teams',
  start_date: '2031-01-05',
  max_teams: '8',
  status: 'published',
};
const gameOptions = [
  { value: '1', label: 'Valorant' },
  { value: '2', label: 'Fortnite' },
];

type Props = { error?: string | null; saving?: boolean; onSubmit?: jest.Mock };

function show({ error = null, saving = false, onSubmit = jest.fn() }: Props = {}) {
  render(
    <TournamentForm
      values={values}
      gameOptions={gameOptions}
      error={error}
      saving={saving}
      onChange={jest.fn()}
      onCancel={jest.fn()}
      onSubmit={(event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        onSubmit();
      }}
    />,
  );
}

test('shows every field with its label and current value', () => {
  show();

  expect(screen.getByLabelText('Name')).toHaveValue('Spring Cup');
  expect(screen.getByLabelText('Game')).toHaveValue('2');
  expect(screen.getByLabelText('Description')).toHaveValue('Open to all teams');
  expect(screen.getByLabelText('Start date')).toHaveValue('2031-01-05');
  expect(screen.getByLabelText('Maximum teams')).toHaveValue(8);
  expect(screen.getByLabelText('Status')).toHaveValue('published');
});

test('uses a real date input and offers the three statuses', () => {
  show();

  expect(screen.getByLabelText('Start date')).toHaveAttribute('type', 'date');
  expect(screen.getByRole('option', { name: 'draft' })).toBeInTheDocument();
  expect(screen.getByRole('option', { name: 'published' })).toBeInTheDocument();
  expect(screen.getByRole('option', { name: 'finished' })).toBeInTheDocument();
});

test('offers every game by name', () => {
  show();

  expect(screen.getByRole('option', { name: 'Valorant' })).toBeInTheDocument();
  expect(screen.getByRole('option', { name: 'Fortnite' })).toBeInTheDocument();
});

test('limits the name and the description to what the server accepts', () => {
  show();

  expect(screen.getByLabelText('Name')).toHaveAttribute('maxlength', '100');
  expect(screen.getByLabelText('Description')).toHaveAttribute('maxlength', '2000');
});

test('shows an error as an alert', () => {
  show({ error: 'Fewer places than registered teams' });

  expect(screen.getByRole('alert')).toHaveTextContent('Fewer places than registered teams');
});

test('disables the button while saving', () => {
  show({ saving: true });

  expect(screen.getByRole('button', { name: 'Saving...' })).toBeDisabled();
});

test('submitting calls the submit handler', async () => {
  const onSubmit = jest.fn();
  show({ onSubmit });

  await userEvent.click(screen.getByRole('button', { name: 'Save' }));

  expect(onSubmit).toHaveBeenCalledTimes(1);
});
