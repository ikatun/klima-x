# gree-ac-control

Next.js app (API plus installable PWA) that controls two Gree air conditioners over the LAN without the
vendor app. Read `HANDOFF.md` first: it holds the unit addresses, the protocol notes and the feature list.
`AGENTS.md` is maintained by Next.js (read the bundled docs in `node_modules/next/dist/docs/` before using
Next APIs; this is a recent major version).

## Stack

- Next.js (App Router, `src/`), React, TypeScript strict, Tailwind CSS, npm
- Runs as a normal Node server (`next start` or `output: 'standalone'`), never serverless: it keeps unit
  keys, cached state and a background poller in memory
- No database. State lives in the units and an in-memory cache; unit list in config; login is a signed cookie

## Commands

- dev: `npm run dev`
- build: `npm run build`
- lint: `npm run lint` (eslint --fix with Prettier rules, then typecheck). Do not invoke ESLint, Prettier or
  tsc directly
- Config: `prettier.config.js`, `eslint.config.mjs`. Path alias `@/*` is `src/*`

## Planned layout

- `src/server/gree/`: Gree protocol client. No Next.js imports. Low-level, knows nothing about HTTP or the UI
- `src/server/`: orchestration (cache, poller, auth). The API routes call it
- `src/app/api/v1/`: versioned HTTP API with friendly field names (`power`, `mode`, `targetTemp`, `fan`);
  the mapping to Gree columns lives in one place. The UI only calls these routes, never the Gree code
- `src/components/`, `src/hooks/`: the PWA UI

## Code rules

- No trivial comments. Comment only non-obvious WHY (business logic, protocol quirks)
- Prefer `undefined` over `null`; use `null` only when an external contract requires it
- File names kebab-case, exported variables camelCase; `.tsx` component files PascalCase
- Prefer `@/` imports; use `./` when the file is in the same directory and the path is shorter
- No re-export files and no barrel `index.ts`; import from the defining module
- Reusable helpers as named `function` declarations, one util per file when shared; pure helpers that don't
  use injected state live in util files, not private methods
- No nested ternaries; no object spread when only a few fields are forwarded; always use braces (`curly`)
- Keep modules small and focused; split anything over about 200 lines
- Prefer small, focused changes; keep behaviour changes separate from renames or restructuring
- Types specific to their purpose; shared types in their own files

## Frontend rules

- Functional components only, named exports, props typed with `interface`. Next requires default exports for
  `page`, `layout`, `route`-adjacent files, so those are the only exception
- Never fetch in components: use hooks from `src/hooks/`
- No `useEffect` to derive state; use `useMemo` or compute inline
- Never use an array index as a `key`
- Tailwind utilities for styling, no CSS Modules; check for an existing component before creating one

## Safety

- The units have no authentication, so the API must always require login. Never expose UDP 7000
- Never commit device keys, the login password or tokens; they come from the environment
- Changing settings changes real equipment in occupied rooms: only send commands the user asked for
