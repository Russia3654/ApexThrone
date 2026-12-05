import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FormEvent, ReactNode } from 'react';
import { MyTeamsState } from '../../../hooks/useMyTeams';
import { useTournamentRegistration } from '../../../hooks/useTournamentRegistration';
import { MyTeam } from '../../../types/teams';
import RegisterTeamBox from './RegisterTeamBox';

// Jest 27 cannot load react-router-dom v7, so Link is replaced by a plain <a> in this test.
jest.mock('react-router-dom', () => {
  const { createElement } = jest.requireActual('react');
  return {
    Link: ({ to, children, className }: { to: string; children: ReactNode; className?: string }) =>
      createElement('a', { href: to, className }, children),
  };
});

const wolves: MyTeam = {
  id: 7,
  name: 'Wolves',
  status: 'approved',
  game_ID: 1,
  game_name: 'Valorant',
  team_size: 5,
  role: 'captain',
};
const lions: MyTeam = { ...wolves, id: 9, name: 'Lions' };

type Registration = ReturnType<typeof useTournamentRegistration>;

function registrationWith(changes: Partial<Registration> = {}): Registration {
  return {
    teamID: '7',
    submitting: false,
    error: null,
    registered: false,
    handleChange: jest.fn(),
    handleSubmit: jest.fn(async (event: FormEvent<HTMLFormElement>) => event.preventDefault()),
    ...changes,
  };
}

type Props = {
  full?: boolean;
  teamsState?: MyTeamsState;
  teams?: MyTeam[];
  registration?: Registration;
};

function show({
  full = false,
  teamsState = { status: 'ready', teams: [wolves] },
  teams = [wolves],
  registration = registrationWith(),
}: Props = {}) {
  render(
    <RegisterTeamBox
      full={full}
      teamsState={teamsState}
      teams={teams}
      registration={registration}
    />,
  );
}

test('says that the teams are loading', () => {
  show({ teamsState: { status: 'loading' }, teams: [] });

  expect(screen.getByRole('status')).toHaveTextContent('Loading your teams...');
});

test('shows the error when the teams could not be loaded', () => {
  show({ teamsState: { status: 'error', message: 'Your teams could not be loaded.' }, teams: [] });

  expect(screen.getByRole('alert')).toHaveTextContent('Your teams could not be loaded.');
});

test('explains what is needed when no team qualifies, and links to the dashboard', () => {
  show({ teams: [] });

  expect(screen.getByText(/approved team of this game that you captain/)).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'My dashboard' })).toHaveAttribute('href', '/dashboard');
  expect(screen.queryByRole('button', { name: 'Register team' })).not.toBeInTheDocument();
});

test('says the tournament is full instead of showing the form', () => {
  show({ full: true });

  expect(screen.getByText('This tournament is full.')).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Register team' })).not.toBeInTheDocument();
});

test('offers each qualifying team in a labelled list', () => {
  show({ teams: [wolves, lions] });

  const select = screen.getByLabelText('Team');
  expect(select).toHaveValue('7');
  expect(screen.getByRole('option', { name: 'Wolves' })).toBeInTheDocument();
  expect(screen.getByRole('option', { name: 'Lions' })).toBeInTheDocument();
});

test('submitting the form calls the submit handler', async () => {
  const registration = registrationWith();
  show({ registration });

  await userEvent.click(screen.getByRole('button', { name: 'Register team' }));

  expect(registration.handleSubmit).toHaveBeenCalledTimes(1);
});

test('disables the button while the request is running', () => {
  show({ registration: registrationWith({ submitting: true }) });

  expect(screen.getByRole('button', { name: 'Registering...' })).toBeDisabled();
});

test('shows the reason the server refused as an alert', () => {
  show({ registration: registrationWith({ error: 'Already registered' }) });

  expect(screen.getByRole('alert')).toHaveTextContent('Already registered');
});

test('after success it shows a confirmation and no form', () => {
  show({ registration: registrationWith({ registered: true }) });

  expect(screen.getByRole('status')).toHaveTextContent('Your team is registered.');
  expect(screen.queryByRole('button', { name: 'Register team' })).not.toBeInTheDocument();
});
