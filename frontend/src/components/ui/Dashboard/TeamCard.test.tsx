import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MyTeam } from '../../../types/teams';
import TeamCard from './TeamCard';

jest.mock('./TeamMembersPanel', () => ({
  __esModule: true,
  default: ({ teamID }: { teamID: number }) => <p>Players of team {teamID}</p>,
}));

const wolves: MyTeam = {
  id: 3,
  name: 'Wolves',
  status: 'pending',
  game_ID: 1,
  game_name: 'Valorant',
  team_size: 5,
  role: 'player',
};

test('the players stay hidden until the card is opened', () => {
  render(
    <ul>
      <TeamCard team={wolves} />
    </ul>,
  );

  expect(screen.queryByText('Players of team 3')).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Show players of Wolves' })).toHaveAttribute(
    'aria-expanded',
    'false',
  );
});

test('opening shows the players, closing hides them again', async () => {
  render(
    <ul>
      <TeamCard team={wolves} />
    </ul>,
  );

  await userEvent.click(screen.getByRole('button', { name: 'Show players of Wolves' }));
  expect(screen.getByText('Players of team 3')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Hide players of Wolves' })).toHaveAttribute(
    'aria-expanded',
    'true',
  );

  await userEvent.click(screen.getByRole('button', { name: 'Hide players of Wolves' }));
  expect(screen.queryByText('Players of team 3')).not.toBeInTheDocument();
});
