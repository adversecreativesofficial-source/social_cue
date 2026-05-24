import { businessDate, businessDayOf, businessMonth } from './businessDay';

test('11:30 PM is the same business day', () => {
  expect(businessDate(new Date(2026, 4, 24, 23, 30))).toBe('2026-05-24');
});

test('6:00 AM is the new business day', () => {
  expect(businessDate(new Date(2026, 4, 24, 6, 0))).toBe('2026-05-24');
});

test('5:59 AM rolls back to the previous business day', () => {
  expect(businessDate(new Date(2026, 4, 24, 5, 59))).toBe('2026-05-23');
});

test('midnight rolls back to the previous business day', () => {
  expect(businessDate(new Date(2026, 4, 24, 0, 0))).toBe('2026-05-23');
});

test('1 AM on the first of the month rolls into the previous month', () => {
  const d = new Date(2026, 5, 1, 1, 0);
  expect(businessDate(d)).toBe('2026-05-31');
  expect(businessMonth(d)).toBe('2026-05');
});

test('1 AM on Jan 1 rolls into the previous year', () => {
  const d = new Date(2026, 0, 1, 2, 0);
  expect(businessDate(d)).toBe('2025-12-31');
  expect(businessMonth(d)).toBe('2025-12');
});

test('businessDayOf returns a Date for the right day', () => {
  const d = new Date(2026, 4, 24, 3, 0);
  expect(businessDayOf(d).getDate()).toBe(23);
});
