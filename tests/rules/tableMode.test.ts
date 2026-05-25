import { afterAll, beforeEach, describe, test } from 'vitest';
import {
  assertSucceeds,
  assertFails,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { doc, setDoc } from 'firebase/firestore';
import { authed, makeEnv, seed } from './setup';

const STAFF = 'staff@example.com';
const ADMIN = 'admin@example.com';

describe('settings/tableModes flip guards', () => {
  let env: RulesTestEnvironment;

  beforeEach(async () => {
    env = await makeEnv();
    await seed(env, {
      whitelistEmails: [STAFF, ADMIN],
      users: [
        { uid: 'staffuid', email: STAFF, role: 'staff' },
        { uid: 'adminuid', email: ADMIN, role: 'admin' },
      ],
    });
  });

  afterAll(async () => {
    if (env) await env.cleanup();
  });

  test('staff can flip split → full when both halves are idle', async () => {
    await seed(env, { tableMode: 'split' });
    const db = authed(env, STAFF, 'staffuid').firestore();
    await assertSucceeds(setDoc(doc(db, 'settings/tableModes'), { large: 'full' }));
  });

  test('admin can flip split → full when both halves are idle', async () => {
    await seed(env, { tableMode: 'split' });
    const db = authed(env, ADMIN, 'adminuid').firestore();
    await assertSucceeds(setDoc(doc(db, 'settings/tableModes'), { large: 'full' }));
  });

  test('staff cannot flip split → full while half A has an active session', async () => {
    await seed(env, { tableMode: 'split', activeSessionStationIds: ['board-large-A'] });
    const db = authed(env, STAFF, 'staffuid').firestore();
    await assertFails(setDoc(doc(db, 'settings/tableModes'), { large: 'full' }));
  });

  test('staff cannot flip split → full while half B has an active session', async () => {
    await seed(env, { tableMode: 'split', activeSessionStationIds: ['board-large-B'] });
    const db = authed(env, STAFF, 'staffuid').firestore();
    await assertFails(setDoc(doc(db, 'settings/tableModes'), { large: 'full' }));
  });

  test('staff can flip full → split when the full board is idle', async () => {
    await seed(env, { tableMode: 'full' });
    const db = authed(env, STAFF, 'staffuid').firestore();
    await assertSucceeds(setDoc(doc(db, 'settings/tableModes'), { large: 'split' }));
  });

  test('staff cannot flip full → split while board-large-full has an active session', async () => {
    await seed(env, { tableMode: 'full', activeSessionStationIds: ['board-large-full'] });
    const db = authed(env, STAFF, 'staffuid').firestore();
    await assertFails(setDoc(doc(db, 'settings/tableModes'), { large: 'split' }));
  });
});
