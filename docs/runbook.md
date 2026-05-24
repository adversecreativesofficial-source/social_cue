# Runbook

Small operational tasks the developer or owner does occasionally. Each entry assumes the local repo is checked out and `pnpm install` has been run.

## Add a new staff or admin email

1. Sign in as an existing admin.
2. Go to `/admin` → **Allowed Emails** → add the email.
3. Tell the new user to sign in with Google. They land as `staff` by default.
4. To promote to admin: `/admin` → **Admins** → "Promote".

The change takes effect immediately; no deploy required.

## Change an hourly rate

Sign in as admin → `/pricing` → edit the value → save. Live for every station immediately. Sessions already in progress keep their snapshotted rate; only new sessions pick up the change.

## Toggle the large board between split and full

The floor page has a control on the large-table card:

- "Switch to Full" — only enabled when both halves (A and B) are idle.
- "Switch to Split" — only enabled when the full table is idle.

If the UI is broken or stuck, an admin can override at `/admin` → **Table Mode**.

## Recover a stuck session

If a session was started by mistake and the station is "stuck" occupied:

1. Open the floor page as admin.
2. Tap the station card → opens the session modal.
3. Use "Stop & Bill" → set the bill to `0` if needed → "Confirm & Reset".

This deletes the `sessions/{stationId}` doc and writes a zero-value `sessionLog` entry (which is auditable, unlike a silent delete).

## Add a new station

1. Edit [`src/lib/stations.ts`](../src/lib/stations.ts), append a new `StationDef`.
2. Add the SVG in [`src/components/floor/svg/`](../src/components/floor/svg/).
3. Update the floor grid in [`src/components/floor/FloorPlan.tsx`](../src/components/floor/FloorPlan.tsx) to place the new station.
4. Add it to the `floorStatus` mirror payload in [`functions/src/syncFloorStatus.ts`](../functions/src/syncFloorStatus.ts).
5. Tests, typecheck, build, deploy.

## Rotate the seed admin

Run `pnpm tsx scripts/seedAdmin.ts <email>` with a service account key in `GOOGLE_APPLICATION_CREDENTIALS`. The script is idempotent — running it twice with the same email is a no-op.

## Deploy

```bash
pnpm typecheck && pnpm lint && pnpm test && pnpm test:rules
pnpm deploy:rules     # if firestore.rules / firestore.indexes.json changed
firebase deploy --only functions   # if functions/ changed
pnpm deploy:hosting   # ships dist/
```

## Emergency: revoke a compromised account

1. Firebase Console → Authentication → find the user → disable.
2. Repo: remove their email from `settings/whitelist.emails` via `/admin`.

Disabling the auth account alone is enough to block sign-in immediately. The whitelist removal prevents them from being re-added later by mistake.

## Exporting data

CSV/Excel exports for session log and accounts live in the respective pages, with a date-range picker.
