import { render, screen } from '@testing-library/react';
import { AdminSummaryState } from '../../../hooks/useAdminSummary';
import AdminSummary from './AdminSummary';

function show(state: AdminSummaryState) {
  render(<AdminSummary state={state} />);
}

test('while loading it says so', () => {
  show({ status: 'loading' });

  expect(screen.getByRole('status')).toHaveTextContent('Loading the summary...');
});

test('an error is announced', () => {
  show({ status: 'error', message: 'The teams could not be loaded.' });

  expect(screen.getByRole('alert')).toHaveTextContent('The teams could not be loaded.');
});

test('shows how many teams wait and how many exist', () => {
  show({ status: 'ready', pending: 2, total: 5 });

  expect(screen.getByRole('heading', { name: 'Teams' })).toBeInTheDocument();
  expect(screen.getByText('2')).toBeInTheDocument();
  expect(screen.getByText('teams are waiting for approval')).toBeInTheDocument();
  expect(screen.getByText('5')).toBeInTheDocument();
  expect(screen.getByText('in total')).toBeInTheDocument();
});

test('one waiting team uses the singular', () => {
  show({ status: 'ready', pending: 1, total: 1 });

  expect(screen.getByText('team is waiting for approval')).toBeInTheDocument();
});
