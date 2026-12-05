import { render, screen } from '@testing-library/react';
import ParticipantList from './ParticipantList';

test('lists every registered team in order, with its position', () => {
  render(
    <ParticipantList
      teams={[
        { id: 1, name: 'Wolves' },
        { id: 2, name: 'Lions' },
      ]}
    />,
  );

  const items = screen.getAllByRole('listitem');
  expect(items).toHaveLength(2);
  expect(items[0]).toHaveTextContent('01Wolves');
  expect(items[1]).toHaveTextContent('02Lions');
});

test('says so when no team has registered', () => {
  render(<ParticipantList teams={[]} />);

  expect(screen.getByText('No team has registered yet.')).toBeInTheDocument();
  expect(screen.queryByRole('list')).not.toBeInTheDocument();
});

test('shows a team name as plain text, never as HTML', () => {
  render(<ParticipantList teams={[{ id: 3, name: '<b>Hack</b>' }]} />);

  expect(screen.getByText('<b>Hack</b>')).toBeInTheDocument();
});
