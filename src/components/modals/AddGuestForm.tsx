import { useState, type FormEvent } from 'react';
import { Button, Input } from '@/components/ui';
import type { Guest } from '@/lib/schemas';
import { describeFirestoreError } from '@/lib/firestoreErrors';
import styles from './AddGuestForm.module.css';

interface AddGuestFormProps {
  initialName?: string;
  initialPhone?: string;
  onCancel: () => void;
  onSubmit: (input: { name: string; phone: string; email?: string }) => Promise<Guest>;
  onAdded: (guest: Guest) => void;
}

export function AddGuestForm({
  initialName = '',
  initialPhone = '',
  onCancel,
  onSubmit,
  onAdded,
}: AddGuestFormProps) {
  const [name, setName] = useState(initialName);
  const [phone, setPhone] = useState(initialPhone);
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (name.trim().length < 2) {
      setError('Enter a name.');
      return;
    }
    if (phone.trim().length < 5) {
      setError('Enter a phone number.');
      return;
    }
    setBusy(true);
    try {
      const guest = await onSubmit({
        name,
        phone,
        ...(email.trim() ? { email } : {}),
      });
      onAdded(guest);
    } catch (err) {
      setError(err instanceof Error ? describeFirestoreError(err.message) : 'Could not add guest.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={submit}>
      <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} autoFocus />
      <Input
        label="Phone"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        inputMode="tel"
      />
      <Input
        label="Email (optional)"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      {error ? (
        <p className={styles.error} role="alert">
          {error}
        </p>
      ) : null}
      <div className={styles.actions}>
        <Button variant="ghost" onClick={onCancel} disabled={busy}>
          Cancel
        </Button>
        <Button type="submit" disabled={busy}>
          {busy ? 'Adding…' : 'Add guest'}
        </Button>
      </div>
    </form>
  );
}
