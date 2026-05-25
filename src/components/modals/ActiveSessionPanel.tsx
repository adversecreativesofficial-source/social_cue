import { useLiveTimer } from '@/components/floor/useLiveTimer';
import { Button } from '@/components/ui';
import { calcBill, fmtCurrency, fmtDuration } from '@/lib/billing';
import type { Session } from '@/lib/schemas';
import { ExtrasPanel } from './ExtrasPanel';
import styles from './ActiveSessionPanel.module.css';

interface ActiveSessionPanelProps {
  session: Session;
  onAddExtra: (item: { name: string; amount: number }) => Promise<void>;
  onRemoveExtra: (id: string) => Promise<void>;
  onStop: () => Promise<void>;
}

export function ActiveSessionPanel({
  session,
  onAddExtra,
  onRemoveExtra,
  onStop,
}: ActiveSessionPanelProps) {
  const startMs = session.startTime.toMillis();
  const elapsed = useLiveTimer(startMs, true);
  const breakdown = calcBill(elapsed, session.rateSnapshot, session.extras);

  return (
    <div className={styles.panel}>
      <header className={styles.header}>
        <div>
          <p className={styles.label}>Guest</p>
          <p className={styles.guestName}>{session.guestName}</p>
        </div>
        <div className={styles.timerWrap}>
          <p className={styles.label}>Elapsed</p>
          <p className={styles.timer}>{fmtDuration(elapsed)}</p>
        </div>
      </header>

      <div className={styles.billRow}>
        <span className={styles.label}>Live bill</span>
        <span className={styles.billValue}>
          {fmtCurrency(breakdown.bill)}
          {breakdown.minApplied ? <em className={styles.minTag}> min</em> : null}
        </span>
      </div>

      <ExtrasPanel items={session.extrasItems} onAdd={onAddExtra} onRemove={onRemoveExtra} />

      <div className={styles.actions}>
        <Button variant="danger" onClick={() => void onStop()}>
          Stop & bill
        </Button>
      </div>
    </div>
  );
}
