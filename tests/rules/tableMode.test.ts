import { afterAll, beforeEach, describe, test } from 'vitest';
import {
  assertSucceeds,
  assertFails,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { doc, setDoc } from 'firebase/firestore';
import { authed, makeEnv, seed } from './setup';

const ADMIN = 'admin@example.com';

describe('settings/tableModes flip guards', () => {
  let env: RulesTestEnvironment;

  beforeEach(async () => {
    env = await makeEnv();
    await seed(env, {
      whitelistEmails: [ADMIN],
      users: [{ uid: 'adminuid', email: ADMIN, role: 'admin' }],
    });
  });

  afterAll(async () => {
    if (env) await env.cleanup();
  });

  test('admin can flip split → full when both halves are idle', async () => {
    await seed(env, { tableMode: 'split' });
    const db = authed(env, ADMIN, 'adminuid').firestore();
    await assertSucceeds(setDoc(doc(db, 'settings/tableModes'), { large: 'full' }));
  });

  test('admin cannot flip split → full while half A has an active session', async () => {
    await seed(env, { tableMode: 'split', activeSessionStationIds: ['board-large-A'] });
    const db = authed(env, ADMIN, 'adminuid').firestore();
    await assertFails(setDoc(doc(db, 'settings/tableModes'), { large: 'full' }));
  });

  test('admin cannot flip split → full while half B has an active session', async () => {
    await seed(env, { tableMode: 'split', activeSessionStationIds: ['board-large-B'] });
    const db = authed(env, ADMIN, 'adminuid').firestore();
    await assertFails(setDoc(doc(db, 'settings/tableModes'), { large: 'full' }));
  });

  test('admin can flip full → split when the full board is idle', async () => {
    await seed(env, { tableMode: 'full' });
    const db = authed(env, ADMIN, 'adminuid').firestore();
    await assertSucceeds(setDoc(doc(db, 'settings/tableModes'), { large: 'split' }));
  });

  test('admin cannot flip full → split while board-large-full has an active session', async () => {
    await seed(env, { tableMode: 'full', activeSessionStationIds: ['board-large-full'] });
    const db = authed(env, ADMIN, 'adminuid').firestore();
    await assertFails(setDoc(doc(db, 'settings/tableModes'), { large: 'split' }));
  });
});
