import { fireEvent, render, screen } from '@testing-library/react';
import CredentialsForm from './CredentialsForm';

function renderForm(overrides: { error?: string | null; submitting?: boolean } = {}) {
  const form = {
    values: { username: 'player_one', password: 'fake-test-password' },
    error: null,
    submitting: false,
    handleChange: jest.fn(),
    handleSubmit: jest.fn(async (event: { preventDefault: () => void }) => event.preventDefault()),
    ...overrides,
  };
  render(
    <CredentialsForm
      title="Create account"
      submitLabel="Register"
      passwordAutoComplete="new-password"
      form={form}
    >
      <p>footer text</p>
    </CredentialsForm>,
  );
  return form;
}

test('shows a heading, two labelled fields and the footer', () => {
  renderForm();

  expect(screen.getByRole('heading', { name: 'Create account' })).toBeInTheDocument();
  expect(screen.getByLabelText('Username')).toHaveValue('player_one');
  expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password');
  expect(screen.getByLabelText('Password')).toHaveAttribute('autocomplete', 'new-password');
  expect(screen.getByText('footer text')).toBeInTheDocument();
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

test('an error shows in the red banner with its text', () => {
  renderForm({ error: 'Wrong username or password' });

  expect(screen.getByRole('alert')).toHaveTextContent('Wrong username or password');
  expect(screen.getByRole('button', { name: 'Register' })).toBeEnabled();
});

test('submitting the form calls the handler', () => {
  const { handleSubmit } = renderForm();

  fireEvent.click(screen.getByRole('button', { name: 'Register' }));

  expect(handleSubmit).toHaveBeenCalled();
});

test('an error is announced', () => {
  renderForm({ error: 'Username already used' });

  expect(screen.getByRole('alert')).toHaveTextContent('Username already used');
});

test('while sending, the button is disabled', () => {
  renderForm({ submitting: true });

  expect(screen.getByRole('button', { name: 'Sending...' })).toBeDisabled();
});
