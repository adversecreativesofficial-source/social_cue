import { onDocumentWritten } from 'firebase-functions/v2/firestore';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';

/**
 * Stations to surface on the public floor display. Mirrors src/lib/stations.ts
 * — the public doc must list the union of all physical slots so the TV can
 * paint the floor the same way the staff app does, irrespective of the
 * splittable table's mode.
 */
const STATION_IDS = [
  'ps4-1',
  'board-large-full',
  'board-large-A',
  'board-large-B',
  'board-2',
  'board-3',
  'board-4',
  'pool-1',
  'pool-2',
  'pool-3',
] as const;

async function rebuildFloorStatus(): Promise<void> {
  const db = getFirestore();
  const [sessionsSnap, modeSnap] = await Promise.all([
    db.collection('sessions').get(),
    db.doc('settings/tableModes').get(),
  ]);

  const occupied = new Set<string>();
  sessionsSnap.forEach((d) => occupied.add(d.id));

  const tableMode = (modeSnap.data()?.large as 'split' | 'full' | undefined) ?? 'split';

  const stations = STATION_IDS.map((id) => ({
    id,
    status: (occupied.has(id) ? 'occupied' : 'available') as 'occupied' | 'available',
  }));

  await db.doc('public/floorStatus').set({
    updatedAt: FieldValue.serverTimestamp(),
    tableMode,
    stations,
  });
}

export const syncFloorStatus = onDocumentWritten('sessions/{stationId}', async () => {
  await rebuildFloorStatus();
});

export const syncFloorStatusOnTableMode = onDocumentWritten('settings/tableModes', async () => {
  await rebuildFloorStatus();
});
