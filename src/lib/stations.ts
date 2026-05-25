import type { StationType, TableMode } from './schemas';

export interface StationDef {
  id: string;
  type: StationType;
  label: string;
  shortLabel: string;
  isLarge?: boolean;
  rateMultiplier?: number;
  /** Which slot of the splittable board this represents. */
  largeRole?: 'A' | 'B' | 'full';
}

const PS4: StationDef = { id: 'ps4-1', type: 'ps4', label: 'Private Room', shortLabel: 'Room' };

const POOL: StationDef[] = [
  { id: 'pool-1', type: 'pool', label: 'Pool 1', shortLabel: 'P1' },
  { id: 'pool-2', type: 'pool', label: 'Pool 2', shortLabel: 'P2' },
  { id: 'pool-3', type: 'pool', label: 'Pool 3', shortLabel: 'P3' },
];

const BOARD_NORMAL: StationDef[] = [
  { id: 'board-2', type: 'board', label: 'Board 2', shortLabel: 'B2' },
  { id: 'board-3', type: 'board', label: 'Board 3', shortLabel: 'B3' },
  { id: 'board-4', type: 'board', label: 'Board 4', shortLabel: 'B4' },
];

const BOARD_LARGE_A: StationDef = {
  id: 'board-large-A',
  type: 'board',
  label: 'Board 1A',
  shortLabel: 'B1A',
  isLarge: true,
  largeRole: 'A',
};
const BOARD_LARGE_B: StationDef = {
  id: 'board-large-B',
  type: 'board',
  label: 'Board 1B',
  shortLabel: 'B1B',
  isLarge: true,
  largeRole: 'B',
};
const BOARD_LARGE_FULL: StationDef = {
  id: 'board-large-full',
  type: 'board',
  label: 'Board 1 (full)',
  shortLabel: 'B1',
  isLarge: true,
  largeRole: 'full',
  rateMultiplier: 2,
};

/**
 * Stations that physically exist at the venue, irrespective of the splittable
 * table's current mode. Use {@link visibleStations} to filter by mode.
 */
export const ALL_STATIONS: StationDef[] = [
  PS4,
  BOARD_LARGE_FULL,
  BOARD_LARGE_A,
  BOARD_LARGE_B,
  ...BOARD_NORMAL,
  ...POOL,
];

const BY_ID = new Map(ALL_STATIONS.map((s) => [s.id, s]));

export function getStation(id: string): StationDef | undefined {
  return BY_ID.get(id);
}

export function requireStation(id: string): StationDef {
  const s = BY_ID.get(id);
  if (!s) throw new Error(`Unknown station: ${id}`);
  return s;
}

/** Stations that should be rendered on the floor for the given table mode. */
export function visibleStations(mode: TableMode): StationDef[] {
  return ALL_STATIONS.filter((s) => {
    if (!s.isLarge) return true;
    if (mode === 'full') return s.largeRole === 'full';
    return s.largeRole === 'A' || s.largeRole === 'B';
  });
}

/** Station IDs whose active session would block flipping into the target mode. */
export function blockingStationIds(targetMode: TableMode): string[] {
  return targetMode === 'full' ? ['board-large-A', 'board-large-B'] : ['board-large-full'];
}
