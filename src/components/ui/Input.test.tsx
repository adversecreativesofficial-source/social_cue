import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Input } from './Input';

test('associates label with input', () => {
  render(<Input label="Phone" />);
  const input = screen.getByLabelText('Phone');
  expect(input.tagName).toBe('INPUT');
});

test('shows error text and marks the input invalid', () => {
  render(<Input label="Email" error="Required" />);
  const input = screen.getByLabelText('Email');
  expect(input).toHaveAttribute('aria-invalid', 'true');
  expect(screen.getByText('Required')).toBeInTheDocument();
});

test('typing updates the value', async () => {
  render(<Input label="Name" />);
  const input = screen.getByLabelText<HTMLInputElement>('Name');
  await userEvent.type(input, 'Alex');
  expect(input.value).toBe('Alex');
});
