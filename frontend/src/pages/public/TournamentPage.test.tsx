import { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import { useTournament } from '../../hooks/useTournament';
import { useTournaments } from '../../hooks/useTournaments';
import { useUserAuth } from '../../hooks/useUserAuth';
import { PublicTournament } from '../../types/tournaments';
import TournamentPage from './TournamentPage';

// Jest 27 cannot load react-router-dom v7: replace the pieces this page uses.
jest.mock('react-router-dom', () => {
  const { createElement } = jest.requireActual('react');
  return {
    useParams: () => ({ id: '4' }),
    Link: ({ to, children, className }: { to: string; children: ReactNode; className?: string }) =>
      createElement('a', { href: to, className }, children),
  };
});
jest.mock('../../hooks/useTournament');
jest.mock('../../hooks/useTournaments');
jest.mock('../../hooks/useUserAuth');
// the registration box has its own tests; here only its presence matters
jest.mock('./TournamentRegistration', () => () => <p>registration box</p>);

const tournament: PublicTournament = {
  id: 4,
  name: 'Spring Cup',
  game_ID: 1,
  game_name: 'Valorant',
  description: '',
  start_date: '2031-01-05',
  max_teams: 8,
  registered_count: 1,
  teams: [{ id: 1, name: 'Wolves' }],
};

function show(startDate: string, auth: 'authenticated' | 'anonymous') {
  (useTournaments as jest.Mock).mockReturnValue({
    status: 'ready',
    tournaments: [
      {
        id: 4,
        name: 'Spring Cup',
        game_name: 'Valorant',
        start_date: startDate,
        max_teams: 8,
        registered_count: 1,
      },
      {
        id: 9,
        name: 'Winter Cup',
        game_name: 'Valorant',
        start_date: '2031-02-01',
        max_teams: 8,
        registered_count: 0,
      },
    ],
  });
  (useTournament as jest.Mock).mockReturnValue({
    status: 'ready',
    tournament: { ...tournament, start_date: startDate },
  });
  (useUserAuth as jest.Mock).mockReturnValue({
    state:
      auth === 'authenticated'
        ? { status: auth, user: { id: 1, username: 'alex' } }
        : { status: auth },
  });
  render(<TournamentPage />);
}

test('a signed-out visitor of an upcoming tournament is asked to sign in', () => {
  show('2031-01-05', 'anonymous');

  expect(screen.getByRole('heading', { name: 'Register a team' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login');
});

test('a signed-in visitor of an upcoming tournament gets the registration box', () => {
  show('2031-01-05', 'authenticated');

  expect(screen.getByText('registration box')).toBeInTheDocument();
});

test('a tournament that is over has no register box for anyone', () => {
  show('2020-01-05', 'anonymous');

  expect(screen.queryByRole('heading', { name: 'Register a team' })).not.toBeInTheDocument();
  expect(screen.queryByRole('link', { name: 'Sign in' })).not.toBeInTheDocument();
});

test('a tournament that is over has no registration box for a signed-in user', () => {
  show('2020-01-05', 'authenticated');

  expect(screen.queryByText('registration box')).not.toBeInTheDocument();
  expect(screen.getByRole('heading', { level: 1, name: 'Spring Cup' })).toBeInTheDocument();
});

test('an upcoming tournament has a countdown and suggests another tournament', () => {
  show('2031-01-05', 'anonymous');

  expect(screen.getByRole('timer')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /Winter Cup/ })).toHaveAttribute(
    'href',
    '/tournaments/9',
  );
});

test('a tournament that is over has neither countdown nor suggestions', () => {
  show('2020-01-05', 'anonymous');

  expect(screen.queryByRole('timer')).not.toBeInTheDocument();
  expect(screen.queryByRole('heading', { name: 'More tournaments' })).not.toBeInTheDocument();
});
