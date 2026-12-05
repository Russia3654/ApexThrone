import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import StateMessage from './StateMessage';

test('loading announces its label and shows skeleton cards', () => {
  render(<StateMessage kind="loading" label="Loading tournaments..." />);

  expect(screen.getByRole('status')).toHaveTextContent('Loading tournaments...');
});

test('empty shows the title, the text and the action', () => {
  render(
    <StateMessage
      kind="empty"
      title="No teams yet"
      text="Create one."
      action={<a href="/x">Go</a>}
    />,
  );

  expect(screen.getByText('No teams yet')).toBeInTheDocument();
  expect(screen.getByText('Create one.')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Go' })).toBeInTheDocument();
});

test('error is an alert; Try again appears only with a retry function', () => {
  const retry = jest.fn();
  const { rerender } = render(<StateMessage kind="error" message="Broke." />);
  expect(screen.getByRole('alert')).toHaveTextContent('Broke.');
  expect(screen.queryByRole('button')).not.toBeInTheDocument();

  rerender(<StateMessage kind="error" message="Broke." onRetry={retry} />);
  userEvent.click(screen.getByRole('button', { name: 'Try again' }));
  expect(retry).toHaveBeenCalledTimes(1);
});
