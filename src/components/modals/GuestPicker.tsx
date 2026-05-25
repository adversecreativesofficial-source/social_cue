import { useMemo, useState } from 'react';
import { Button, Input } from '@/components/ui';
import type { Guest } from '@/lib/schemas';
import styles from './GuestPicker.module.css';

interface GuestPickerProps {
  guests: Guest[];
  onPick: (guest: Guest) => void;
  onAddNew: (prefill: { name: string; phone: string }) => void;
  busy?: boolean;
}

export function GuestPicker({ guests, onPick, onAddNew, busy }: GuestPickerProps) {
  const [q, setQ] = useState('');

  const matches = useMemo(() => filterGuests(guests, q), [guests, q]);
  const looksLikePhone = /^\+?\d[\d\s-]{4,}$/.test(q.trim());
  const showAddNew = q.trim().length >= 2;

  return (
    <div className={styles.picker}>
      <Input
        label="Guest"
        placeholder="Search by name or phone"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        autoFocus
      />
      <ul className={styles.list} role="listbox" aria-label="Guests">
        {matches.length === 0 && q.trim() === '' ? (
          <li className={styles.empty}>Type to search for a guest.</li>
        ) : null}
        {matches.map((g) => (
          <li key={g.id}>
            <button type="button" className={styles.row} onClick={() => onPick(g)} disabled={busy}>
              <span className={styles.name}>{g.name}</span>
              <span className={styles.phone}>{g.phone}</span>
            </button>
          </li>
        ))}
        {showAddNew ? (
          <li>
            <Button
              variant="secondary"
              fullWidth
              onClick={() =>
                onAddNew(
                  looksLikePhone ? { name: '', phone: q.trim() } : { name: q.trim(), phone: '' },
                )
              }
            >
              + Add new guest “{q.trim()}”
            </Button>
          </li>
        ) : null}
      </ul>
    </div>
  );
}

function filterGuests(guests: Guest[], q: string): Guest[] {
  const term = q.trim().toLowerCase();
  if (!term) return guests.slice(0, 8);
  return guests
    .filter((g) => g.name.toLowerCase().includes(term) || g.phone.toLowerCase().includes(term))
    .slice(0, 12);
}
