# Architecture

## Shape

A single-page React app talking directly to Firestore over `onSnapshot`, with one tiny Cloud Function that maintains a sanitized public mirror of the floor state.

```
  Browser (React)                  Firebase
  ┌──────────────┐                 ┌──────────────────────────┐
  │  Pages       │ ─── snapshot ─► │  Firestore collections   │
  │  Hooks       │ ◄── snapshot ── │   sessions/              │
  │  Zustand UI  │                 │   guests/                │
  │              │  Google sign-in │   sessionLog/            │
  │              │ ──────────────► │   accounts/              │
  │              │                 │   settings/{...}         │
  └──────────────┘                 │   users/                 │
         │                         │   public/floorStatus  ◄──┐
         │  read-only fetch        └──────────────────────────┘
         ▼                              ▲
  ┌──────────────┐                      │
  │ /status page │ ─────────────────────┘
  │   (TV)       │                   ┌──────────────────────────┐
  └──────────────┘                   │  Cloud Function          │
                                     │   syncFloorStatus()      │
                                     │   trigger: sessions/*    │
                                     │   trigger: settings/...  │
                                     └──────────────────────────┘
```

## Seams

| Seam                               | What lives there                                             |
| ---------------------------------- | ------------------------------------------------------------ |
| `src/lib/firebase.ts`              | Firebase initialization. Nothing else imports `firebase/*`.  |
| `src/lib/schemas.ts`               | zod schemas. Every Firestore read parses through here.       |
| `src/lib/billing.ts`               | Pure billing math. No Firestore, no React.                   |
| `src/lib/businessDay.ts`           | The "6 AM rollover" rule. One place, everyone uses it.       |
| `src/lib/stations.ts`              | Station registry and rate multipliers. Static.               |
| `src/hooks/*`                      | One hook per Firestore concern; emits already-validated data |
| `src/store/useUIStore.ts`          | UI-only state (active modal, theme, panel)                   |
| `firestore.rules`                  | Authoritative access policy                                  |
| `functions/src/syncFloorStatus.ts` | The only server-side write to `public/floorStatus`           |

## Why these choices

- **No state-management library for data.** Firestore's `onSnapshot` already gives us live state. Mirroring it into Redux/RTK Query buys nothing for an app this size and doubles the source of truth.
- **zod at the boundary.** Firestore is schemaless. Without a runtime parse, every consumer has to assume shape; with it, the rest of the app can use plain TS types and trust them.
- **One Cloud Function.** Everything else is client-side. The function exists only because the public `/status` doc needs a write the client cannot be trusted to make on its own (it strips PII).
- **CSS Modules + tokens.** Tailwind, styled-components, etc. are not worth their weight here. A small set of brand primitives in `components/ui/` plus per-component modules keeps the styling local and the bundle small.
- **Split-table state lives in Firestore, not in code.** The fact that the large board is currently `split` or `full` is operational state, not config. It needs to survive deploys and be writeable by an admin without a release.

## Build & deploy

- Vite builds to `dist/`.
- `firebase deploy --only hosting` ships `dist/`.
- `firebase deploy --only firestore:rules,firestore:indexes` ships the rules + composite indexes.
- `firebase deploy --only functions` ships the floor-status syncer.
