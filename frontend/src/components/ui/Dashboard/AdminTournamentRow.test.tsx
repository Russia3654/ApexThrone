import { render, screen } from '@testing-library/react';
import { ReactNode } from 'react';
import { AdminTournamentSummary } from '../../../types/tournaments';
import AdminTournamentRow from './AdminTournamentRow';

// Jest 27 cannot load react-router-dom v7, so Link is replaced by a plain <a> in this test.
jest.mock('react-router-dom', () => {
  const { createElement } = jest.requireActual('react');
  return {
    Link: ({
      to,
      children,
      className,
      'aria-label': label,
    }: {
      to: string;
      children: ReactNode;
      className?: string;
      'aria-label'?: string;
    }) => createElement('a', { href: to, className, 'aria-label': label }, children),
  };
});

const cup: AdminTournamentSummary = {
  id: 4,
  name: 'Spring Cup',
  game_name: 'Valorant',
  start_date: '2031-01-05',
  max_teams: 8,
  status: 'draft',
  registered_count: 2,
};

function show(tournament: AdminTournamentSummary = cup) {
  render(
    <table>
      <tbody>
        <AdminTournamentRow tournament={tournament} />
      </tbody>
    </table>,
  );
}

test('shows the name, game, date, places and status in one row', () => {
  show();

  expect(screen.getByRole('rowheader', { name: 'Spring Cup' })).toBeInTheDocument();
  expect(screen.getByText('Valorant')).toBeInTheDocument();
  expect(screen.getByText('5 January 2031')).toBeInTheDocument();
  expect(screen.getByText('2 / 8')).toBeInTheDocument();
  expect(screen.getByText('draft')).toBeInTheDocument();
});

test('links to the edit and delete screens of this tournament', () => {
  show();

  expect(screen.getByRole('link', { name: 'Edit Spring Cup' })).toHaveAttribute(
    'href',
    '/admin/tournaments/4/edit',
  );
  expect(screen.getByRole('link', { name: 'Delete Spring Cup' })).toHaveAttribute(
    'href',
    '/admin/tournaments/4/delete',
  );
});

test('has no View link, because the admin list is the overview', () => {
  show();

  expect(screen.queryByRole('link', { name: 'View Spring Cup' })).not.toBeInTheDocument();
});

test('shows the name as plain text, not as HTML', () => {
  show({ ...cup, name: '<i>Cup</i>' });

  expect(screen.getByRole('rowheader', { name: '<i>Cup</i>' })).toBeInTheDocument();
});
