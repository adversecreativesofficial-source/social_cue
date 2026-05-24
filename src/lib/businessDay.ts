import { format, subDays } from 'date-fns';

/** Hour at which the business day rolls over. Sessions before this are the previous day. */
export const ROLLOVER_HOUR = 6;

/**
 * Returns the business-day date that the given moment belongs to.
 * Anything between 00:00 and 05:59 inclusive is counted as the previous day.
 */
export function businessDayOf(d: Date): Date {
  if (d.getHours() < ROLLOVER_HOUR) return subDays(d, 1);
  return d;
}

export function businessDate(d: Date): string {
  return format(businessDayOf(d), 'yyyy-MM-dd');
}

export function businessMonth(d: Date): string {
  return format(businessDayOf(d), 'yyyy-MM');
}
