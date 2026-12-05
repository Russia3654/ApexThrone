import { render, screen } from '@testing-library/react';
import ParticipantList from './ParticipantList';

test('lists every registered team in order, with its position', () => {
  render(
    <ParticipantList
      teams={[
        { id: 1, name: 'Wolves' },
        { id: 2, name: 'Lions' },
      ]}
      max={2}
    />,
  );

  const items = screen.getAllByRole('listitem');
  expect(items).toHaveLength(2);
  expect(items[0]).toHaveTextContent('01Wolves');
  expect(items[1]).toHaveTextContent('02Lions');
});

test('says so when no team has registered', () => {
  render(<ParticipantList teams={[]} max={8} />);

  expect(screen.getByText('Be the first team to register.')).toBeInTheDocument();
  expect(screen.queryByRole('list')).not.toBeInTheDocument();
});

test('shows a team name as plain text, never as HTML', () => {
  render(<ParticipantList teams={[{ id: 3, name: '<b>Hack</b>' }]} max={8} />);

  expect(screen.getByText('<b>Hack</b>')).toBeInTheDocument();
});

test('shows at most 4 open slots, hidden from screen readers', () => {
  render(<ParticipantList teams={[{ id: 1, name: 'Wolves' }]} max={16} />);

  expect(screen.getAllByText('Open slot', { ignore: 'x' })).toHaveLength(4);
  expect(screen.getAllByRole('listitem')).toHaveLength(1);
});

test('shows no open slot when the tournament is full', () => {
  render(<ParticipantList teams={[{ id: 1, name: 'Wolves' }]} max={1} />);

  expect(screen.queryByText('Open slot')).not.toBeInTheDocument();
});

test('shows how many teams of the maximum are registered', () => {
  render(<ParticipantList teams={[{ id: 1, name: 'Wolves' }]} max={16} />);

  expect(screen.getByText('1 / 16')).toBeInTheDocument();
});
