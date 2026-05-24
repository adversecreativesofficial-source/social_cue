import {
  ALL_STATIONS,
  blockingStationIds,
  getStation,
  requireStation,
  visibleStations,
} from './stations';

test('every station has a unique id', () => {
  const ids = ALL_STATIONS.map((s) => s.id);
  expect(new Set(ids).size).toBe(ids.length);
});

test('the splittable board has three slots', () => {
  const large = ALL_STATIONS.filter((s) => s.isLarge);
  expect(large.map((s) => s.largeRole).sort()).toEqual(['A', 'B', 'full']);
});

test('only the full slot of the large board carries a rate multiplier', () => {
  expect(getStation('board-large-full')?.rateMultiplier).toBe(2);
  expect(getStation('board-large-A')?.rateMultiplier).toBeUndefined();
  expect(getStation('board-large-B')?.rateMultiplier).toBeUndefined();
});

test('visibleStations in split mode shows halves A and B, not the full slot', () => {
  const ids = visibleStations('split').map((s) => s.id);
  expect(ids).toContain('board-large-A');
  expect(ids).toContain('board-large-B');
  expect(ids).not.toContain('board-large-full');
});

test('visibleStations in full mode shows the full slot, not the halves', () => {
  const ids = visibleStations('full').map((s) => s.id);
  expect(ids).toContain('board-large-full');
  expect(ids).not.toContain('board-large-A');
  expect(ids).not.toContain('board-large-B');
});

test('visibleStations always includes the non-large stations', () => {
  for (const mode of ['split', 'full'] as const) {
    const ids = visibleStations(mode).map((s) => s.id);
    expect(ids).toContain('ps4-1');
    expect(ids).toContain('pool-1');
    expect(ids).toContain('board-2');
  }
});

test('blockingStationIds reflects the mode being entered', () => {
  expect(blockingStationIds('full')).toEqual(['board-large-A', 'board-large-B']);
  expect(blockingStationIds('split')).toEqual(['board-large-full']);
});

test('requireStation throws on unknown ids', () => {
  expect(() => requireStation('nope')).toThrow(/Unknown station/);
});
