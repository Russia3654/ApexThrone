import { render, screen } from '@testing-library/react';
import GettingStarted from './GettingStarted';

const steps = [
  { label: 'Account created', done: true },
  { label: 'Team created', done: true },
  { label: 'Team approved', done: false },
  { label: 'Registered for a tournament', done: false },
];

test('shows every step and tells which are done', () => {
  render(<GettingStarted steps={steps} />);

  expect(screen.getByText(/Account created/)).toHaveTextContent('(done)');
  expect(screen.getByText(/Team approved/)).toHaveTextContent('(not yet)');
});

test('the progress bar reports the percentage of done steps', () => {
  render(<GettingStarted steps={steps} />);

  expect(screen.getByRole('progressbar', { name: 'Getting started progress' })).toHaveAttribute(
    'aria-valuenow',
    '50',
  );
});
