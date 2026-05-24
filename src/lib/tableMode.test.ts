import { canFlipTo } from './tableMode';

test('split → full is allowed when both halves are idle', () => {
  expect(canFlipTo('full', [])).toEqual({ ok: true });
  expect(canFlipTo('full', ['pool-1'])).toEqual({ ok: true });
});

test('split → full is blocked while half A has an active session', () => {
  const r = canFlipTo('full', ['board-large-A']);
  expect(r.ok).toBe(false);
  if (!r.ok) expect(r.blockingStationIds).toEqual(['board-large-A']);
});

test('split → full is blocked while half B has an active session', () => {
  const r = canFlipTo('full', ['board-large-B']);
  expect(r.ok).toBe(false);
  if (!r.ok) expect(r.blockingStationIds).toEqual(['board-large-B']);
});

test('split → full names both halves when both are active', () => {
  const r = canFlipTo('full', ['board-large-A', 'board-large-B']);
  expect(r.ok).toBe(false);
  if (!r.ok) expect(r.blockingStationIds).toEqual(['board-large-A', 'board-large-B']);
});

test('full → split is allowed when the full board is idle', () => {
  expect(canFlipTo('split', [])).toEqual({ ok: true });
});

test('full → split is blocked while board-large-full has an active session', () => {
  const r = canFlipTo('split', ['board-large-full']);
  expect(r.ok).toBe(false);
  if (!r.ok) expect(r.blockingStationIds).toEqual(['board-large-full']);
});

test('an unrelated active session does not block either flip', () => {
  expect(canFlipTo('full', ['pool-2', 'ps4-1']).ok).toBe(true);
  expect(canFlipTo('split', ['pool-2', 'ps4-1']).ok).toBe(true);
});
