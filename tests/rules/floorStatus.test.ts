import { afterAll, beforeAll, describe, test } from 'vitest';
import {
  assertSucceeds,
  assertFails,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, Timestamp } from 'firebase/firestore';
import { makeEnv, seed, unauthed } from './setup';

let env: RulesTestEnvironment;

describe('public/floorStatus', () => {
  beforeAll(async () => {
    env = await makeEnv();
    await seed(env, {
      whitelistEmails: ['owner@example.com'],
      users: [{ uid: 'owner', email: 'owner@example.com', role: 'admin' }],
    });
    await env.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'public/floorStatus'), {
        updatedAt: Timestamp.now(),
        tableMode: 'split',
        stations: [{ id: 'pool-1', status: 'available' }],
      });
    });
  });

  afterAll(async () => {
    await env.cleanup();
  });

  test('anonymous user can read floorStatus', async () => {
    await assertSucceeds(getDoc(doc(unauthed(env).firestore(), 'public/floorStatus')));
  });

  test('anonymous user cannot write floorStatus', async () => {
    await assertFails(
      setDoc(doc(unauthed(env).firestore(), 'public/floorStatus'), {
        updatedAt: Timestamp.now(),
        tableMode: 'split',
        stations: [],
      }),
    );
  });

  test('anonymous user cannot read anything else', async () => {
    const db = unauthed(env).firestore();
    await assertFails(getDoc(doc(db, 'sessions/pool-1')));
    await assertFails(getDoc(doc(db, 'guests/anyone')));
    await assertFails(getDoc(doc(db, 'sessionLog/x')));
    await assertFails(getDoc(doc(db, 'accounts/x')));
    await assertFails(getDoc(doc(db, 'settings/pricing')));
  });
});
