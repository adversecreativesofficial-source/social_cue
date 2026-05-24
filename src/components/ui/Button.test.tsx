import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button } from './Button';

test('renders its label', () => {
  render(<Button>Start session</Button>);
  expect(screen.getByRole('button', { name: 'Start session' })).toBeInTheDocument();
});

test('fires onClick', async () => {
  const onClick = vi.fn();
  render(<Button onClick={onClick}>Tap</Button>);
  await userEvent.click(screen.getByRole('button'));
  expect(onClick).toHaveBeenCalledOnce();
});

test('does not fire onClick when disabled', async () => {
  const onClick = vi.fn();
  render(
    <Button onClick={onClick} disabled>
      Tap
    </Button>,
  );
  await userEvent.click(screen.getByRole('button'));
  expect(onClick).not.toHaveBeenCalled();
});

test('defaults to type=button so it does not submit forms accidentally', () => {
  render(<Button>X</Button>);
  expect(screen.getByRole('button')).toHaveAttribute('type', 'button');
});
