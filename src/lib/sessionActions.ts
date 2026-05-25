import {
  collection,
  deleteDoc,
  doc,
  runTransaction,
  serverTimestamp,
  setDoc,
  Timestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import { calcBill, rateForStation, sumExtras } from './billing';
import { businessDate, businessMonth } from './businessDay';
import { getStation } from './stations';
import type { ExtrasItem, PaymentMethod, Pricing, Session, TableMode } from './schemas';

export interface StartSessionInput {
  stationId: string;
  guestId: string;
  guestName: string;
  guestPhone?: string;
  pricing: Pricing;
}

export async function startSession({
  stationId,
  guestId,
  guestName,
  guestPhone,
  pricing,
}: StartSessionInput): Promise<void> {
  const station = getStation(stationId);
  if (!station) throw new Error(`Unknown station: ${stationId}`);

  await setDoc(doc(db, 'sessions', stationId), {
    stationId,
    stationType: station.type,
    guestId,
    guestName,
    ...(guestPhone ? { guestPhone } : {}),
    startTime: serverTimestamp(),
    status: 'active',
    rateSnapshot: rateForStation(stationId, pricing),
    totalSec: 0,
    sessionBill: 0,
    extras: 0,
    extrasItems: [],
    bill: 0,
    minApplied: false,
  });
}

export async function addExtra(stationId: string, item: Omit<ExtrasItem, 'id'>): Promise<void> {
  const id = (globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`) as string;
  const ref = doc(db, 'sessions', stationId);
  await runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    const data = snap.data() as Session | undefined;
    if (!data) throw new Error('Session no longer exists');
    const items = [...data.extrasItems, { id, name: item.name.trim(), amount: item.amount }];
    const extras = sumExtras(items);
    tx.update(ref, { extrasItems: items, extras });
  });
}

export async function removeExtra(stationId: string, itemId: string): Promise<void> {
  const ref = doc(db, 'sessions', stationId);
  await runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    const data = snap.data() as Session | undefined;
    if (!data) throw new Error('Session no longer exists');
    const items = data.extrasItems.filter((i) => i.id !== itemId);
    tx.update(ref, { extrasItems: items, extras: sumExtras(items) });
  });
}

export interface StopSessionInput {
  stationId: string;
  nowMs?: number;
}

/** Freezes the session at its current elapsed time and bill. */
export async function stopSession({
  stationId,
  nowMs = Date.now(),
}: StopSessionInput): Promise<void> {
  const ref = doc(db, 'sessions', stationId);
  await runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    const data = snap.data() as Session | undefined;
    if (!data) throw new Error('Session no longer exists');
    const startMs = data.startTime.toMillis();
    const elapsedSec = Math.max(0, Math.floor((nowMs - startMs) / 1000));
    const breakdown = calcBill(elapsedSec, data.rateSnapshot, data.extras);
    tx.update(ref, {
      status: 'stopped',
      totalSec: elapsedSec,
      sessionBill: breakdown.sessionBill,
      bill: breakdown.bill,
      minApplied: breakdown.minApplied,
    });
  });
}

/** Re-arms a stopped session so the timer keeps counting from the original start. */
export async function resumeSession(stationId: string): Promise<void> {
  await setDoc(doc(db, 'sessions', stationId), { status: 'active' }, { merge: true });
}

export interface CheckoutInput {
  stationId: string;
  payment: PaymentMethod;
  /** Optional manual override of the final bill. */
  finalBill?: number;
  remark?: string;
  /** When the splittable table's mode matters for analytics. */
  tableMode?: TableMode;
}

/**
 * Closes a session: writes a sessionLog entry, writes the matching accounts
 * income row, and deletes the live session doc. Runs as a transaction so the
 * three writes succeed or fail together.
 */
export async function checkoutSession({
  stationId,
  payment,
  finalBill,
  remark = '',
  tableMode,
}: CheckoutInput): Promise<string> {
  const sessionRef = doc(db, 'sessions', stationId);
  const logRef = doc(collection(db, 'sessionLog'));
  const accountRef = doc(collection(db, 'accounts'));

  const station = getStation(stationId);
  if (!station) throw new Error(`Unknown station: ${stationId}`);

  await runTransaction(db, async (tx) => {
    const snap = await tx.get(sessionRef);
    const data = snap.data() as Session | undefined;
    if (!data) throw new Error('Session no longer exists');
    if (data.status !== 'stopped') {
      throw new Error('Stop the session before checking out');
    }

    const endTime = Timestamp.now();
    const bill = finalBill ?? data.bill;
    const businessDay = businessDate(endTime.toDate());
    const businessMo = businessMonth(endTime.toDate());

    const logPayload = {
      stationId,
      stationType: station.type,
      guestId: data.guestId,
      guestName: data.guestName,
      ...(data.guestPhone ? { guestPhone: data.guestPhone } : {}),
      startTime: data.startTime,
      endTime,
      durationSec: data.totalSec,
      rateSnapshot: data.rateSnapshot,
      sessionBill: data.sessionBill,
      extras: data.extras,
      extrasItems: data.extrasItems,
      bill,
      minApplied: data.minApplied,
      payment,
      remark,
      businessDate: businessDay,
      businessMonth: businessMo,
      ...(tableMode && station.isLarge ? { tableMode } : {}),
    };

    const accountPayload = {
      type: 'income' as const,
      source: 'session' as const,
      category: station.type,
      amount: bill,
      payment,
      remark,
      sessionLogId: logRef.id,
      businessDate: businessDay,
      businessMonth: businessMo,
      createdAt: serverTimestamp(),
    };

    tx.set(logRef, logPayload);
    tx.set(accountRef, accountPayload);
    tx.delete(sessionRef);
  });

  return logRef.id;
}

/** Deletes a session without writing log/accounts. Admin recovery only. */
export async function discardSession(stationId: string): Promise<void> {
  await deleteDoc(doc(db, 'sessions', stationId));
}
