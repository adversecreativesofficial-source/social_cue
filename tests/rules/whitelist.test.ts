import { afterAll, beforeAll, describe, test } from 'vitest';
import { assertFails, type RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { doc, getDoc } from 'firebase/firestore';
import { authed, makeEnv, seed } from './setup';

let env: RulesTestEnvironment;

describe('whitelist gate', () => {
  beforeAll(async () => {
    env = await makeEnv();
    await seed(env, {
      whitelistEmails: ['allowed@example.com'],
      users: [{ uid: 'allowed', email: 'allowed@example.com', role: 'staff' }],
      pricing: { ps4: 150, board: 80, pool: 100 },
    });
  });

  afterAll(async () => {
    await env.cleanup();
  });

  test('authenticated-but-unlisted user is denied everywhere', async () => {
    const db = authed(env, 'intruder@example.com').firestore();
    await assertFails(getDoc(doc(db, 'settings/pricing')));
    await assertFails(getDoc(doc(db, 'sessions/pool-1')));
    await assertFails(getDoc(doc(db, 'guests/x')));
    await assertFails(getDoc(doc(db, 'accounts/x')));
  });
});
