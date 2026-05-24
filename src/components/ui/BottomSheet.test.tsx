import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BottomSheet } from './BottomSheet';

test('does not render when closed', () => {
  render(
    <BottomSheet open={false} onClose={vi.fn()} title="Hi">
      body
    </BottomSheet>,
  );
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

test('renders title and body when open', () => {
  render(
    <BottomSheet open onClose={vi.fn()} title="Start session">
      <p>Pick a guest</p>
    </BottomSheet>,
  );
  expect(screen.getByRole('dialog')).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Start session' })).toBeInTheDocument();
  expect(screen.getByText('Pick a guest')).toBeInTheDocument();
});

test('closes on Escape and on close-button click', async () => {
  const onClose = vi.fn();
  render(
    <BottomSheet open onClose={onClose} title="X">
      body
    </BottomSheet>,
  );

  await userEvent.keyboard('{Escape}');
  expect(onClose).toHaveBeenCalledTimes(1);

  await userEvent.click(screen.getByRole('button', { name: 'Close' }));
  expect(onClose).toHaveBeenCalledTimes(2);
});
