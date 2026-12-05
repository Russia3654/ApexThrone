import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Pagination from './Pagination';

test('shows nothing when everything fits on one page', () => {
  render(<Pagination page={1} pages={1} onChange={jest.fn()} />);

  expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
});

test('shows the current page and the total', () => {
  render(<Pagination page={2} pages={3} onChange={jest.fn()} />);

  expect(screen.getByText('Page 2 of 3')).toBeInTheDocument();
});

test('Previous is disabled on the first page, Next on the last', () => {
  const { rerender } = render(<Pagination page={1} pages={3} onChange={jest.fn()} />);
  expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();
  expect(screen.getByRole('button', { name: 'Next' })).toBeEnabled();

  rerender(<Pagination page={3} pages={3} onChange={jest.fn()} />);
  expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
});

test('the buttons ask for the neighbouring page', async () => {
  const onChange = jest.fn();
  render(<Pagination page={2} pages={3} onChange={onChange} />);

  await userEvent.click(screen.getByRole('button', { name: 'Previous' }));
  await userEvent.click(screen.getByRole('button', { name: 'Next' }));

  expect(onChange).toHaveBeenNthCalledWith(1, 1);
  expect(onChange).toHaveBeenNthCalledWith(2, 3);
});
