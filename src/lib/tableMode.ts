import type { TableMode } from './schemas';
import { blockingStationIds } from './stations';

export type FlipResult = { ok: true } | { ok: false; reason: string; blockingStationIds: string[] };

/**
 * Decides whether the large board can transition between split and full given
 * the set of stations that currently have an active session.
 */
export function canFlipTo(
  target: TableMode,
  activeSessionStationIds: Iterable<string>,
): FlipResult {
  const active = new Set(activeSessionStationIds);
  const blockers = blockingStationIds(target).filter((id) => active.has(id));
  if (blockers.length === 0) return { ok: true };
  return {
    ok: false,
    reason:
      target === 'full'
        ? 'Both halves of the large board must be idle to merge to one full table.'
        : 'The full large board must be idle to split it into two halves.',
    blockingStationIds: blockers,
  };
}
