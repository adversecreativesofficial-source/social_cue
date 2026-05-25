import { useMemo, useState } from 'react';
import { Button, Input, StampCard } from '@/components/ui';
import { AddGuestForm } from '@/components/modals/AddGuestForm';
import { BottomSheet } from '@/components/ui';
import { useAuthContext } from '@/auth/useAuthContext';
import { useGuests } from '@/hooks/useGuests';
import type { Guest } from '@/lib/schemas';
import styles from './GuestsPage.module.css';

export function GuestsPage() {
  const { guests, loading, addGuest, deleteGuest } = useGuests();
  const auth = useAuthContext();
  const isAdmin = auth.status.state === 'authed' && auth.status.user.role === 'admin';
  const [search, setSearch] = useState('');
  const [adding, setAdding] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return guests;
    return guests.filter(
      (g) => g.name.toLowerCase().includes(q) || g.phone.toLowerCase().includes(q),
    );
  }, [guests, search]);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.heading}>Guests</h1>
          <p className={styles.lede}>
            {loading ? 'Loading…' : `${guests.length} guest${guests.length === 1 ? '' : 's'}.`}
          </p>
        </div>
        <Button onClick={() => setAdding(true)}>Add guest</Button>
      </header>

      <Input
        placeholder="Search by name or phone"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className={styles.search}
      />

      <ul className={styles.list}>
        {filtered.length === 0 ? (
          <li className={styles.empty}>
            {search ? 'No matches.' : 'No guests yet. Add one to get started.'}
          </li>
        ) : null}
        {filtered.map((g) => (
          <li key={g.id}>
            <GuestRow guest={g} canDelete={isAdmin} onDelete={() => void deleteGuest(g.id)} />
          </li>
        ))}
      </ul>

      <BottomSheet open={adding} onClose={() => setAdding(false)} title="Add guest">
        <AddGuestForm
          onCancel={() => setAdding(false)}
          onSubmit={addGuest}
          onAdded={() => setAdding(false)}
        />
      </BottomSheet>
    </div>
  );
}

interface GuestRowProps {
  guest: Guest;
  canDelete: boolean;
  onDelete: () => void;
}

function GuestRow({ guest, canDelete, onDelete }: GuestRowProps) {
  const [confirming, setConfirming] = useState(false);

  return (
    <StampCard accent="paper" padded={false} className={styles.row}>
      <div className={styles.rowBody}>
        <div className={styles.identity}>
          <p className={styles.name}>{guest.name}</p>
          {guest.email ? <p className={styles.email}>{guest.email}</p> : null}
        </div>
        <p className={styles.phone}>{guest.phone}</p>
        {canDelete ? (
          confirming ? (
            <div className={styles.confirm}>
              <Button size="sm" variant="ghost" onClick={() => setConfirming(false)}>
                Cancel
              </Button>
              <Button size="sm" variant="danger" onClick={onDelete}>
                Delete
              </Button>
            </div>
          ) : (
            <Button size="sm" variant="ghost" onClick={() => setConfirming(true)}>
              Delete
            </Button>
          )
        ) : null}
      </div>
    </StampCard>
  );
}
