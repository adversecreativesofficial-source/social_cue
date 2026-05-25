import type { Account, SessionLog, StationType } from './schemas';

export interface AnalyticsSummary {
  totalSessions: number;
  totalRevenue: number;
  avgDurationSec: number;

  byType: Record<StationType, { sessions: number; revenue: number; avgDurationSec: number }>;
  byPayment: Record<'cash' | 'card' | 'online', { count: number; amount: number }>;
  byHour: number[]; // 24 buckets, revenue per starting hour
  byWeekday: number[]; // 7 buckets, Sun..Sat, revenue
  topGuests: { name: string; total: number; count: number }[];
  largeTableSplit: { split: number; full: number };
}

export function summarize(rows: SessionLog[]): AnalyticsSummary {
  const byType: AnalyticsSummary['byType'] = {
    ps4: { sessions: 0, revenue: 0, avgDurationSec: 0 },
    board: { sessions: 0, revenue: 0, avgDurationSec: 0 },
    pool: { sessions: 0, revenue: 0, avgDurationSec: 0 },
  };
  const byPayment: AnalyticsSummary['byPayment'] = {
    cash: { count: 0, amount: 0 },
    card: { count: 0, amount: 0 },
    online: { count: 0, amount: 0 },
  };
  const byHour = new Array<number>(24).fill(0);
  const byWeekday = new Array<number>(7).fill(0);
  const guestAcc = new Map<string, { name: string; total: number; count: number }>();
  const largeTableSplit = { split: 0, full: 0 };

  let totalDuration = 0;

  for (const r of rows) {
    const type = r.stationType;
    byType[type].sessions += 1;
    byType[type].revenue += r.bill;
    byType[type].avgDurationSec += r.durationSec;

    byPayment[r.payment].count += 1;
    byPayment[r.payment].amount += r.bill;

    const start = r.startTime.toDate();
    byHour[start.getHours()] = (byHour[start.getHours()] ?? 0) + r.bill;
    byWeekday[start.getDay()] = (byWeekday[start.getDay()] ?? 0) + r.bill;

    const acc = guestAcc.get(r.guestId) ?? { name: r.guestName, total: 0, count: 0 };
    acc.total += r.bill;
    acc.count += 1;
    guestAcc.set(r.guestId, acc);

    if (r.tableMode === 'split') largeTableSplit.split += r.bill;
    if (r.tableMode === 'full') largeTableSplit.full += r.bill;

    totalDuration += r.durationSec;
  }

  for (const t of Object.keys(byType) as StationType[]) {
    const stats = byType[t];
    stats.avgDurationSec =
      stats.sessions > 0 ? Math.round(stats.avgDurationSec / stats.sessions) : 0;
  }

  const totalRevenue = rows.reduce((acc, r) => acc + r.bill, 0);
  const totalSessions = rows.length;
  const avgDurationSec = totalSessions > 0 ? Math.round(totalDuration / totalSessions) : 0;

  const topGuests = [...guestAcc.values()].sort((a, b) => b.total - a.total).slice(0, 5);

  return {
    totalSessions,
    totalRevenue,
    avgDurationSec,
    byType,
    byPayment,
    byHour,
    byWeekday,
    topGuests,
    largeTableSplit,
  };
}

export interface MonthTotals {
  month: string;
  income: number;
  expense: number;
  profit: number;
}

export function monthTotals(accounts: Account[]): MonthTotals[] {
  const map = new Map<string, { income: number; expense: number }>();
  for (const a of accounts) {
    const t = map.get(a.businessMonth) ?? { income: 0, expense: 0 };
    if (a.type === 'income') t.income += a.amount;
    else t.expense += a.amount;
    map.set(a.businessMonth, t);
  }
  const out: MonthTotals[] = [];
  for (const [month, { income, expense }] of map) {
    out.push({ month, income, expense, profit: income - expense });
  }
  out.sort((a, b) => (a.month < b.month ? 1 : -1));
  return out;
}
