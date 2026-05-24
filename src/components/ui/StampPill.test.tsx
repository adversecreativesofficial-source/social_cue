import { render, screen } from '@testing-library/react';
import { StampPill } from './StampPill';

test('renders monogram and label', () => {
  render(
    <StampPill tone="available" monogram="A">
      Available
    </StampPill>,
  );
  expect(screen.getByText('A')).toBeInTheDocument();
  expect(screen.getByText('Available')).toBeInTheDocument();
});
