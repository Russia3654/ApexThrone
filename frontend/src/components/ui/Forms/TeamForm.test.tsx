import { fireEvent, render, screen } from '@testing-library/react';
import { useTeamForm } from '../../../hooks/useTeamForm';
import TeamForm from './TeamForm';

type Form = ReturnType<typeof useTeamForm>;

const ready: Form['load'] = {
  status: 'ready',
  gameOptions: [{ value: '1', label: 'Valorant (5 players)' }],
};

function renderForm(overrides: Partial<Form> = {}) {
  const form: Form = {
    load: ready,
    values: { name: 'Wolves', game_ID: '1' },
    error: null,
    saving: false,
    handleChange: jest.fn(),
    handleSubmit: jest.fn(async (event: { preventDefault: () => void }) => event.preventDefault()),
    ...overrides,
  };
  render(<TeamForm form={form} />);
  return form;
}

test('has labelled fields and sends the form', () => {
  const { handleSubmit } = renderForm();

  expect(screen.getByLabelText('Team name')).toHaveValue('Wolves');
  expect(screen.getByLabelText('Game')).toHaveValue('1');
  fireEvent.click(screen.getByRole('button', { name: 'Create team' }));
  expect(handleSubmit).toHaveBeenCalled();
});

test('while the games load there is no form yet', () => {
  renderForm({ load: { status: 'loading' } });

  expect(screen.getByRole('status')).toHaveTextContent('Loading games...');
  expect(screen.queryByRole('button')).not.toBeInTheDocument();
});

test('a games error is announced', () => {
  renderForm({ load: { status: 'error', message: 'The games could not be loaded.' } });

  expect(screen.getByRole('alert')).toHaveTextContent('The games could not be loaded.');
});

test('without any game it says so', () => {
  renderForm({ load: { status: 'ready', gameOptions: [] } });

  expect(screen.getByText('No games are available yet.')).toBeInTheDocument();
  expect(screen.queryByRole('button')).not.toBeInTheDocument();
});

test('shows a refusal and disables the button while saving', () => {
  renderForm({ error: 'Team name already used', saving: true });

  expect(screen.getByRole('alert')).toHaveTextContent('Team name already used');
  expect(screen.getByRole('button', { name: 'Creating...' })).toBeDisabled();
});
