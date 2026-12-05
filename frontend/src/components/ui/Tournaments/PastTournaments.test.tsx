import { render, screen } from '@testing-library/react';
import { ReactNode } from 'react';
import PastTournaments from './PastTournaments';

jest.mock('react-router-dom', () => {
  const { createElement } = jest.requireActual('react');
  return {
    Link: ({ to, children, className }: { to: string; children: ReactNode; className?: string }) =>
      createElement('a', { href: to, className }, children),
  };
});

const old = {
  id: 4,
  name: 'Autumn Cup',
  game_name: 'Dota 2',
  start_date: '2020-10-01',
  max_teams: 8,
  registered_count: 8,
};

test('lists the past tournaments with a link to each', () => {
  render(<PastTournaments state={{ status: 'ready', tournaments: [old] }} />);

  expect(screen.getByRole('heading', { name: 'Past tournaments' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Autumn Cup' })).toHaveAttribute(
    'href',
    '/tournaments/4',
  );
});

test.each([
  [{ status: 'loading' as const }],
  [{ status: 'error' as const, message: 'x' }],
  [{ status: 'ready' as const, tournaments: [] }],
])('shows nothing while loading, on an error or when empty (%#)', (state) => {
  const { container } = render(<PastTournaments state={state} />);

  expect(container).toBeEmptyDOMElement();
});
