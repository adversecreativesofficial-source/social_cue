import { requireStation } from './stations';
import type { Pricing, StationType } from './schemas';

/** Minimum-charge threshold: sessions shorter than this are flat-billed. */
export const MIN_DURATION_SEC = 30 * 60;

/** Flat minimum charge as a fraction of the hourly rate. */
export const MIN_CHARGE_FACTOR = 0.6;

export function rateForStation(stationId: string, pricing: Pricing): number {
  const station = requireStation(stationId);
  const base = baseRate(station.type, pricing);
  return base * (station.rateMultiplier ?? 1);
}

export function baseRate(type: StationType, pricing: Pricing): number {
  return pricing[type];
}

export interface BillBreakdown {
  durationSec: number;
  sessionBill: number;
  extras: number;
  bill: number;
  minApplied: boolean;
}

/**
 * Computes the bill for a session. Sessions under {@link MIN_DURATION_SEC} are
 * charged a flat {@link MIN_CHARGE_FACTOR} × rate instead of pro-rated time.
 *
 * `rate` is per hour. `extras` is the total of ad-hoc items already summed by
 * the caller (drinks, snacks, etc.).
 */
export function calcBill(durationSec: number, rate: number, extras = 0): BillBreakdown {
  if (durationSec < 0) throw new Error(`durationSec must be non-negative, got ${durationSec}`);
  if (rate < 0) throw new Error(`rate must be non-negative, got ${rate}`);
  if (extras < 0) throw new Error(`extras must be non-negative, got ${extras}`);

  const proRated = (rate * durationSec) / 3600;
  const minApplied = durationSec > 0 && durationSec < MIN_DURATION_SEC;
  const sessionBill = minApplied ? rate * MIN_CHARGE_FACTOR : proRated;
  return {
    durationSec,
    sessionBill: round2(sessionBill),
    extras: round2(extras),
    bill: round2(sessionBill + extras),
    minApplied,
  };
}

export function sumExtras(items: { amount: number }[]): number {
  return items.reduce((acc, i) => acc + i.amount, 0);
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function fmtDuration(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  const mm = m.toString().padStart(2, '0');
  const ss = r.toString().padStart(2, '0');
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

export function fmtCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}
