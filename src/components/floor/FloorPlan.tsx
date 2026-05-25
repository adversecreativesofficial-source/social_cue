import { StationCard } from './StationCard';
import { SplittableBoardCard } from './SplittableBoardCard';
import { getStation } from '@/lib/stations';
import type { Pricing, Session, TableMode } from '@/lib/schemas';
import styles from './FloorPlan.module.css';

interface FloorPlanProps {
  pricing: Pricing;
  sessions: Map<string, Session>;
  tableMode: TableMode;
  onOpenStation: (stationId: string) => void;
}

export function FloorPlan({ pricing, sessions, tableMode, onOpenStation }: FloorPlanProps) {
  const board2 = getStation('board-2')!;
  const board3 = getStation('board-3')!;
  const board4 = getStation('board-4')!;
  const pool1 = getStation('pool-1')!;
  const pool2 = getStation('pool-2')!;
  const pool3 = getStation('pool-3')!;
  const ps4 = getStation('ps4-1')!;

  return (
    <div className={styles.floor}>
      <section className={styles.boardStrip} aria-label="Board tables">
        <SplittableBoardCard
          mode={tableMode}
          sessions={sessions}
          pricing={pricing}
          onOpenStation={onOpenStation}
        />
        {[board2, board3, board4].map((s) => (
          <StationCard
            key={s.id}
            station={s}
            session={sessions.get(s.id)}
            pricing={pricing}
            onClick={() => onOpenStation(s.id)}
          />
        ))}
      </section>

      <section className={styles.poolColumn} aria-label="Pool tables">
        {[pool1, pool2, pool3].map((s) => (
          <StationCard
            key={s.id}
            station={s}
            session={sessions.get(s.id)}
            pricing={pricing}
            onClick={() => onOpenStation(s.id)}
            layout="wide"
          />
        ))}
      </section>

      <section className={styles.ps4Column} aria-label="PS4 private room">
        <StationCard
          station={ps4}
          session={sessions.get(ps4.id)}
          pricing={pricing}
          onClick={() => onOpenStation(ps4.id)}
          layout="tall"
        />
      </section>

      <footer className={styles.servicePoint} aria-label="Service point">
        Service point
      </footer>
    </div>
  );
}
