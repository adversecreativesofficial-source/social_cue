import { useState } from 'react';
import { Button, Input } from '@/components/ui';
import { fmtCurrency } from '@/lib/billing';
import type { ExtrasItem } from '@/lib/schemas';
import styles from './ExtrasPanel.module.css';

interface ExtrasPanelProps {
  items: ExtrasItem[];
  onAdd: (item: { name: string; amount: number }) => Promise<void>;
  onRemove: (id: string) => Promise<void>;
  disabled?: boolean;
}

export function ExtrasPanel({ items, onAdd, onRemove, disabled }: ExtrasPanelProps) {
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit() {
    const parsedAmount = Number(amount);
    if (!name.trim() || !Number.isFinite(parsedAmount) || parsedAmount <= 0) return;
    setBusy(true);
    try {
      await onAdd({ name: name.trim(), amount: parsedAmount });
      setName('');
      setAmount('');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className={styles.panel}>
      <h3 className={styles.heading}>Extras</h3>
      {items.length === 0 ? (
        <p className={styles.empty}>No extras yet.</p>
      ) : (
        <ul className={styles.list}>
          {items.map((item) => (
            <li key={item.id} className={styles.row}>
              <span className={styles.name}>{item.name}</span>
              <span className={styles.amount}>{fmtCurrency(item.amount)}</span>
              <button
                type="button"
                className={styles.remove}
                onClick={() => void onRemove(item.id)}
                disabled={disabled}
                aria-label={`Remove ${item.name}`}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className={styles.addRow}>
        <Input
          label="Item"
          placeholder="e.g. Cola"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={styles.itemInput}
        />
        <Input
          label="₹"
          inputMode="decimal"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className={styles.amountInput}
        />
        <Button onClick={() => void submit()} disabled={busy || disabled}>
          Add
        </Button>
      </div>
    </section>
  );
}
