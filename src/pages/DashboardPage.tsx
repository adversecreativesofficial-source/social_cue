import { useMemo } from 'react';
import { format } from 'date-fns';
import { Button, StampCard } from '@/components/ui';
import { useAccounts } from '@/hooks/useAccounts';
import { monthTotals } from '@/lib/analytics';
import { fmtCurrency } from '@/lib/billing';
import styles from './DashboardPage.module.css';

export function DashboardPage() {
  const { rows, loadedMonths, loadOlder, hasMore, loading } = useAccounts();
  const totals = useMemo(() => monthTotals(rows), [rows]);

  const overall = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const t of totals) {
      income += t.income;
      expense += t.expense;
    }
    return { income, expense, profit: income - expense };
  }, [totals]);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.heading}>Dashboard</h1>
          <p className={styles.lede}>
            Monthly profit & loss across {loadedMonths.length} month
            {loadedMonths.length === 1 ? '' : 's'}.
          </p>
        </div>
        {hasMore ? (
          <Button variant="ghost" onClick={loadOlder} disabled={loading}>
            Include older months
          </Button>
        ) : null}
      </header>

      <section className={styles.summary}>
        <SummaryCard label="Income" amount={overall.income} accent="green" />
        <SummaryCard label="Expense" amount={overall.expense} accent="red" />
        <SummaryCard label="Profit" amount={overall.profit} accent="ink" />
      </section>

      <section className={styles.months}>
        {totals.length === 0 && !loading ? <p className={styles.empty}>No data yet.</p> : null}
        {totals.map((t) => (
          <StampCard accent="paper" key={t.month}>
            <header className={styles.monthHeader}>
              <h3>{format(new Date(t.month + '-01'), 'MMMM yyyy')}</h3>
              <span className={t.profit >= 0 ? styles.profit : styles.loss}>
                {fmtCurrency(t.profit)}
              </span>
            </header>
            <dl className={styles.kv}>
              <div>
                <dt>Income</dt>
                <dd>{fmtCurrency(t.income)}</dd>
              </div>
              <div>
                <dt>Expense</dt>
                <dd>{fmtCurrency(t.expense)}</dd>
              </div>
            </dl>
          </StampCard>
        ))}
      </section>
    </div>
  );
}

function SummaryCard({
  label,
  amount,
  accent,
}: {
  label: string;
  amount: number;
  accent: 'green' | 'red' | 'ink';
}) {
  return (
    <StampCard accent={accent}>
      <p className={styles.summaryLabel}>{label}</p>
      <p className={styles.summaryAmount}>{fmtCurrency(amount)}</p>
    </StampCard>
  );
}
