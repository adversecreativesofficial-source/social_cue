import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { StampCard, StampPill } from '@/components/ui';
import { Logo } from '@/components/brand';
import { usePublicFloorStatus } from '@/hooks/usePublicFloorStatus';
import { getStation } from '@/lib/stations';
import {
  BoardTableSvg,
  PoolTableSvg,
  Ps4RoomSvg,
  SplittableBoardSvg,
} from '@/components/floor/svg';
import styles from './StatusPage.module.css';

export function StatusPage() {
  const { status, loading, error } = usePublicFloorStatus();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(id);
  }, []);

  if (loading) {
    return <div className={styles.empty}>Loading…</div>;
  }
  if (error || !status) {
    return <div className={styles.empty}>Floor status unavailable.</div>;
  }

  const occupiedSet = new Set(
    status.stations.filter((s) => s.status === 'occupied').map((s) => s.id),
  );

  const visible = status.stations.filter((s) => {
    const station = getStation(s.id);
    if (!station?.isLarge) return true;
    if (status.tableMode === 'full') return station.largeRole === 'full';
    return station.largeRole === 'A' || station.largeRole === 'B';
  });

  const summary = {
    available: visible.filter((s) => s.status === 'available').length,
    occupied: visible.filter((s) => s.status === 'occupied').length,
  };

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Logo size={48} />
        <div className={styles.clock}>
          <p className={styles.time}>{format(now, 'h:mm a')}</p>
          <p className={styles.date}>{format(now, 'EEEE, d MMM')}</p>
        </div>
      </header>

      <section className={styles.summary}>
        <StampPill tone="available">{summary.available} available</StampPill>
        <StampPill tone="occupied">{summary.occupied} occupied</StampPill>
      </section>

      <div className={styles.grid}>
        {visible.map((s) => {
          const station = getStation(s.id);
          if (!station) return null;
          const occupied = s.status === 'occupied';
          return (
            <StampCard
              key={s.id}
              accent={occupied ? 'red' : station.type === 'ps4' ? 'purple' : 'paper'}
              className={styles.card}
            >
              <div className={styles.illustration}>
                {station.type === 'pool' ? (
                  <PoolTableSvg occupied={occupied} />
                ) : station.type === 'ps4' ? (
                  <Ps4RoomSvg occupied={occupied} />
                ) : station.isLarge && station.largeRole === 'full' ? (
                  <SplittableBoardSvg
                    mode="full"
                    leftOccupied={occupiedSet.has('board-large-full')}
                  />
                ) : (
                  <BoardTableSvg occupied={occupied} />
                )}
              </div>
              <div className={styles.cardFoot}>
                <h2 className={styles.cardTitle}>{station.label}</h2>
                <StampPill tone={occupied ? 'occupied' : 'available'}>
                  {occupied ? 'Occupied' : 'Available'}
                </StampPill>
              </div>
            </StampCard>
          );
        })}
      </div>
    </div>
  );
}
