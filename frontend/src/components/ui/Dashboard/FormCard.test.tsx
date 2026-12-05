import { render, screen } from '@testing-library/react';
import ErrorBanner from './ErrorBanner';
import FormCard from './FormCard';

test('FormCard shows its children', () => {
  render(<FormCard>inside</FormCard>);

  expect(screen.getByText('inside')).toBeInTheDocument();
});

test('FormCard uses a crimson bar for the danger tone', () => {
  render(<FormCard tone="danger">x</FormCard>);

  expect(screen.getByText('x')).toHaveClass('before:bg-crimson');
});

test('ErrorBanner is announced as an alert', () => {
  render(<ErrorBanner message="Slug already used" />);

  expect(screen.getByRole('alert')).toHaveTextContent('Slug already used');
});
