import {
  calcBill,
  fmtCurrency,
  fmtDuration,
  MIN_DURATION_SEC,
  rateForStation,
  sumExtras,
} from './billing';
import type { Pricing } from './schemas';

const PRICING: Pricing = { ps4: 150, board: 80, pool: 100 };

test('rateForStation: normal pool table', () => {
  expect(rateForStation('pool-1', PRICING)).toBe(100);
});

test('rateForStation: PS4 room', () => {
  expect(rateForStation('ps4-1', PRICING)).toBe(150);
});

test('rateForStation: normal board uses board rate', () => {
  expect(rateForStation('board-2', PRICING)).toBe(80);
});

test('rateForStation: the full large board is double the board rate', () => {
  expect(rateForStation('board-large-full', PRICING)).toBe(160);
});

test('rateForStation: each half of the large board is the normal board rate', () => {
  expect(rateForStation('board-large-A', PRICING)).toBe(80);
  expect(rateForStation('board-large-B', PRICING)).toBe(80);
});

test('rateForStation throws on unknown stations', () => {
  expect(() => rateForStation('not-a-station', PRICING)).toThrow(/Unknown station/);
});

test('calcBill: a 1-hour pool session at ₹100/hr is ₹100', () => {
  const b = calcBill(3600, 100);
  expect(b.bill).toBe(100);
  expect(b.minApplied).toBe(false);
});

test('calcBill: a 2-hour 30-minute session pro-rates correctly', () => {
  const b = calcBill(2.5 * 3600, 100);
  expect(b.bill).toBe(250);
});

test('calcBill: sessions shorter than 30 min get the flat minimum (60% of rate)', () => {
  const b = calcBill(10 * 60, 100);
  expect(b.minApplied).toBe(true);
  expect(b.bill).toBe(60);
  expect(b.sessionBill).toBe(60);
});

test('calcBill: 29-min 59-sec session still hits the minimum', () => {
  const b = calcBill(MIN_DURATION_SEC - 1, 100);
  expect(b.minApplied).toBe(true);
  expect(b.bill).toBe(60);
});

test('calcBill: exactly 30 min pro-rates (not minimum)', () => {
  const b = calcBill(MIN_DURATION_SEC, 100);
  expect(b.minApplied).toBe(false);
  expect(b.bill).toBe(50);
});

test('calcBill: zero-duration session is ₹0 and the minimum does NOT apply', () => {
  const b = calcBill(0, 100);
  expect(b.bill).toBe(0);
  expect(b.minApplied).toBe(false);
});

test('calcBill: extras are added on top of the session bill', () => {
  const b = calcBill(3600, 100, 75);
  expect(b.bill).toBe(175);
  expect(b.extras).toBe(75);
});

test('calcBill: extras still apply when the minimum is in effect', () => {
  const b = calcBill(10 * 60, 100, 40);
  expect(b.minApplied).toBe(true);
  expect(b.bill).toBe(100);
});

test('calcBill: rejects negative inputs', () => {
  expect(() => calcBill(-1, 100)).toThrow();
  expect(() => calcBill(0, -1)).toThrow();
  expect(() => calcBill(0, 0, -1)).toThrow();
});

test('calcBill: rounds to two decimals', () => {
  const b = calcBill(33, 100);
  expect(b.bill).toBe(60);
});

test('sumExtras adds amounts', () => {
  expect(sumExtras([{ amount: 50 }, { amount: 25 }, { amount: 10 }])).toBe(85);
  expect(sumExtras([])).toBe(0);
});

test('fmtDuration < 1 hour shows MM:SS', () => {
  expect(fmtDuration(0)).toBe('00:00');
  expect(fmtDuration(59)).toBe('00:59');
  expect(fmtDuration(125)).toBe('02:05');
});

test('fmtDuration ≥ 1 hour shows H:MM:SS', () => {
  expect(fmtDuration(3600)).toBe('1:00:00');
  expect(fmtDuration(3661)).toBe('1:01:01');
});

test('fmtCurrency formats as INR', () => {
  expect(fmtCurrency(100)).toMatch(/100/);
  expect(fmtCurrency(100)).toMatch(/₹/);
});
