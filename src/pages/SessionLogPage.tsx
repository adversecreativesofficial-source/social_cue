import { useMemo } from 'react';
import { format } from 'date-fns';
import { Button, StampCard, StampPill } from '@/components/ui';
import { useSessionLog } from '@/hooks/useSessionLog';
import { downloadXlsx } from '@/lib/exportXlsx';
import { fmtCurrency, fmtDuration } from '@/lib/billing';
import { requireStation } from '@/lib/stations';
import type { SessionLog } from '@/lib/schemas';
import styles from './SessionLogPage.module.css';

export function SessionLogPage() {
  const { rows, loadedMonths, loadOlder, hasMore, loading } = useSessionLog();

  const grouped = useMemo(() => groupByMonth(rows), [rows]);

  function exportAll() {
    const data = rows.map((r) => ({
      Date: r.businessDate,
      Station: requireStation(r.stationId).label,
      Guest: r.guestName,
      Phone: r.guestPhone ?? '',
      Start: format(r.startTime.toDate(), 'yyyy-MM-dd HH:mm'),
      End: format(r.endTime.toDate(), 'yyyy-MM-dd HH:mm'),
      'Duration (min)': Math.round(r.durationSec / 60),
      'Rate (₹/hr)': r.rateSnapshot,
      Session: r.sessionBill,
      Extras: r.extras,
      Total: r.bill,
      'Min applied': r.minApplied ? 'yes' : '',
      Payment: r.payment,
      Remark: r.remark,
      'Table mode': r.tableMode ?? '',
    }));
    downloadXlsx(
      data,
      `session-log_${loadedMonths[loadedMonths.length - 1] ?? 'export'}_to_${loadedMonths[0] ?? ''}.xlsx`,
    );
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.heading}>Session log</h1>
          <p className={styles.lede}>
            {loading
              ? 'Loading…'
              : `${rows.length} session${rows.length === 1 ? '' : 's'} across ${loadedMonths.length} month${loadedMonths.length === 1 ? '' : 's'}.`}
          </p>
        </div>
        <Button variant="secondary" onClick={exportAll} disabled={rows.length === 0}>
          Export .xlsx
        </Button>
      </header>

      {grouped.length === 0 && !loading ? (
        <p className={styles.empty}>No sessions logged yet for the loaded period.</p>
      ) : null}

      {grouped.map(({ month, days }) => (
        <section key={month} className={styles.monthSection}>
          <h2 className={styles.monthHeading}>{format(new Date(month + '-01'), 'MMMM yyyy')}</h2>
          {days.map(({ day, entries, total }) => (
            <div key={day} className={styles.dayBlock}>
              <header className={styles.dayHeader}>
                <h3>{format(new Date(day), 'EEE, d MMM')}</h3>
                <span className={styles.dayTotal}>{fmtCurrency(total)}</span>
              </header>
              <ul className={styles.entries}>
                {entries.map((r) => (
                  <li key={r.id}>
                    <Entry row={r} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      ))}

      {hasMore ? (
        <div className={styles.loadMore}>
          <Button variant="ghost" onClick={loadOlder} disabled={loading}>
            Load older months
          </Button>
        </div>
      ) : null}
    </div>
  );
}

function Entry({ row }: { row: SessionLog }) {
  const station = requireStation(row.stationId);
  return (
    <StampCard accent="paper" padded={false} className={styles.entry}>
      <div className={styles.entryBody}>
        <div className={styles.entryLead}>
          <p className={styles.entryGuest}>{row.guestName}</p>
          <p className={styles.entryMeta}>
            {station.label} · {format(row.startTime.toDate(), 'h:mm a')} →{' '}
            {format(row.endTime.toDate(), 'h:mm a')} · {fmtDuration(row.durationSec)}
          </p>
        </div>
        <div className={styles.entryRight}>
          <StampPill tone="info">{labelPayment(row.payment)}</StampPill>
          <span className={styles.entryAmount}>{fmtCurrency(row.bill)}</span>
        </div>
      </div>
      {row.remark ? <p className={styles.remark}>{row.remark}</p> : null}
    </StampCard>
  );
}

function labelPayment(p: SessionLog['payment']): string {
  return p === 'cash' ? 'Cash' : p === 'card' ? 'Card' : 'Online';
}

interface DayGroup {
  day: string;
  entries: SessionLog[];
  total: number;
}
interface MonthGroup {
  month: string;
  days: DayGroup[];
}

function groupByMonth(rows: SessionLog[]): MonthGroup[] {
  const monthMap = new Map<string, Map<string, SessionLog[]>>();
  for (const r of rows) {
    const m: Map<string, SessionLog[]> =
      monthMap.get(r.businessMonth) ?? new Map<string, SessionLog[]>();
    const list: SessionLog[] = m.get(r.businessDate) ?? [];
    list.push(r);
    m.set(r.businessDate, list);
    monthMap.set(r.businessMonth, m);
  }
  const months: MonthGroup[] = [];
  for (const [month, days] of monthMap) {
    const dayList: DayGroup[] = [];
    for (const [day, entries] of days) {
      entries.sort((a, b) => b.startTime.toMillis() - a.startTime.toMillis());
      dayList.push({
        day,
        entries,
        total: entries.reduce((acc, r) => acc + r.bill, 0),
      });
    }
    dayList.sort((a, b) => (a.day < b.day ? 1 : -1));
    months.push({ month, days: dayList });
  }
  months.sort((a, b) => (a.month < b.month ? 1 : -1));
  return months;
}
