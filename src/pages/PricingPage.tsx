import { useEffect, useState } from 'react';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Button, Input, StampCard } from '@/components/ui';
import { useAuthContext } from '@/auth/useAuthContext';
import { usePricing } from '@/hooks/usePricing';
import { pricingSchema, type Pricing } from '@/lib/schemas';
import { fmtCurrency } from '@/lib/billing';
import styles from './PricingPage.module.css';

export function PricingPage() {
  const pricing = usePricing();
  const auth = useAuthContext();
  const isAdmin = auth.status.state === 'authed' && auth.status.user.role === 'admin';

  const [draft, setDraft] = useState<Record<keyof Pricing, string>>({
    ps4: String(pricing.ps4),
    board: String(pricing.board),
    pool: String(pricing.pool),
  });
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setDraft({
      ps4: String(pricing.ps4),
      board: String(pricing.board),
      pool: String(pricing.pool),
    });
  }, [pricing.ps4, pricing.board, pricing.pool]);

  const parsed = pricingSchema.safeParse({
    ps4: Number(draft.ps4),
    board: Number(draft.board),
    pool: Number(draft.pool),
  });

  const dirty =
    Number(draft.ps4) !== pricing.ps4 ||
    Number(draft.board) !== pricing.board ||
    Number(draft.pool) !== pricing.pool;

  async function save() {
    if (!parsed.success) return;
    setBusy(true);
    setError(null);
    try {
      await setDoc(doc(db, 'settings/pricing'), parsed.data);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save pricing.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={styles.page}>
      <header>
        <h1 className={styles.heading}>Pricing</h1>
        <p className={styles.lede}>
          Hourly rates. {isAdmin ? 'Edit and save.' : 'View only — ask an admin to make changes.'}
        </p>
      </header>

      <div className={styles.grid}>
        {(['ps4', 'board', 'pool'] as const).map((key) => (
          <StampCard accent={accentFor(key)} key={key}>
            <p className={styles.label}>{labelFor(key)}</p>
            <p className={styles.current}>{fmtCurrency(pricing[key])} / hour</p>
            <Input
              label="₹ per hour"
              value={draft[key]}
              inputMode="decimal"
              onChange={(e) => setDraft((d) => ({ ...d, [key]: e.target.value }))}
              disabled={!isAdmin}
            />
          </StampCard>
        ))}
      </div>

      <p className={styles.note}>
        The full Board 1 (when not split) bills at <strong>2× the board rate</strong>. Each half of
        Board 1 bills at the board rate.
      </p>

      {isAdmin ? (
        <div className={styles.actions}>
          {saved ? <span className={styles.saved}>Saved.</span> : null}
          {error ? (
            <span className={styles.error} role="alert">
              {error}
            </span>
          ) : null}
          <Button onClick={() => void save()} disabled={!dirty || !parsed.success || busy}>
            {busy ? 'Saving…' : 'Save changes'}
          </Button>
        </div>
      ) : null}
    </div>
  );
}

function labelFor(key: keyof Pricing): string {
  return key === 'ps4' ? 'Private room' : key === 'board' ? 'Board table' : 'Pool table';
}

function accentFor(key: keyof Pricing): 'purple' | 'orange' | 'green' {
  return key === 'ps4' ? 'purple' : key === 'board' ? 'orange' : 'green';
}
