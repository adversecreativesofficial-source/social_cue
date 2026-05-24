import { useState } from 'react';
import { Button, BottomSheet, Input, StampCard, StampPill } from '@/components/ui';
import { Logo } from '@/components/brand';
import styles from './App.module.css';

export function App() {
  const [sheetOpen, setSheetOpen] = useState(false);

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <Logo size={36} />
      </header>

      <main className={styles.main}>
        <h1 className={styles.heading}>The Social Cue</h1>
        <p className={styles.lede}>
          Design system preview — components in <code>src/components/ui</code>.
        </p>

        <section className={styles.section}>
          <h2>Stamp cards</h2>
          <div className={styles.cardRow}>
            <StampCard accent="paper">
              <StampPill tone="available" monogram="A">
                Available
              </StampPill>
              <h3 className={styles.cardTitle}>Pool 1</h3>
              <p className={styles.cardMeta}>Ready when you are.</p>
            </StampCard>
            <StampCard accent="orange">
              <StampPill tone="billing" monogram="B">
                Billing
              </StampPill>
              <h3 className={styles.cardTitle}>Board 2</h3>
              <p className={styles.cardMeta}>00:42:18 · ₹56.00</p>
            </StampCard>
            <StampCard accent="red">
              <StampPill tone="occupied" monogram="O">
                Occupied
              </StampPill>
              <h3 className={styles.cardTitle}>PS4 Room</h3>
              <p className={styles.cardMeta}>Aman · 01:12:04</p>
            </StampCard>
          </div>
        </section>

        <section className={styles.section}>
          <h2>Buttons</h2>
          <div className={styles.row}>
            <Button>Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger">Danger</Button>
            <Button disabled>Disabled</Button>
          </div>
        </section>

        <section className={styles.section}>
          <h2>Inputs</h2>
          <div className={styles.row}>
            <Input label="Guest name" placeholder="Search or add new" />
            <Input label="Phone" hint="10 digits" />
            <Input label="Email" error="Already in use" defaultValue="x@y" />
          </div>
        </section>

        <section className={styles.section}>
          <h2>Bottom sheet</h2>
          <Button onClick={() => setSheetOpen(true)}>Open sheet</Button>
        </section>
      </main>

      <BottomSheet open={sheetOpen} onClose={() => setSheetOpen(false)} title="Pool 1">
        <p>This is where the session modal will live.</p>
        <div className={styles.sheetActions}>
          <Button variant="secondary" onClick={() => setSheetOpen(false)}>
            Cancel
          </Button>
          <Button onClick={() => setSheetOpen(false)}>Start session</Button>
        </div>
      </BottomSheet>
    </div>
  );
}
