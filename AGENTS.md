# AGENTS.md

Verified Bounty: live video challenges. Product requirements are in `docs/PRD.md`. This file is the engineering contract. Nested `AGENTS.md` files in each zone add local rules.

## Definition of done
Run `npm run verify`: rule self-test, structure check, code check, per-zone typecheck, Oxlint (type-aware on `src` and `tests`, plain on tooling files, warnings denied), dependency-cruiser, and tests with 100% coverage on `src/domain`. Then run the app and exercise the changed flow.

## Directory map (zones)
Each zone is a runtime or trust boundary. Code cannot cross a boundary except through the arrows below. Dependency-cruiser enforces this, and each zone has its own tsconfig so the wrong globals do not type-check.

```
src/
  domain/      pure business logic, one folder per function, grouped by context
  contracts/   zod schemas shared across the wire, split by audience
  shared/      tiny runtime-neutral helpers
  client/      browser code, one folder per surface
  server/      Node code: api, db, providers, storage, workers
tests/invariants/   one test per PRD invariant (I1-I19)
specs/              TLA+ models
```

| Zone | May import | Never imports |
|---|---|---|
| `domain` | `shared`, `contracts/common`, zod | `client`, `server`, Node, DOM, react, db or provider SDKs |
| `contracts` | zod | everything else |
| `shared` | nothing | every other zone |
| `client/<surface>` | `contracts/common`, `contracts/<surface>`, `shared`, `client/shared` | `server`, `domain`, other surfaces, Node |
| `server` | `domain`, `contracts`, `shared` | `client` |

Surfaces: `participant` (recording, receipts, appeals), `creator` (create, inbox, play live), `overlay` (shows only what was deliberately sent), `staff` (review, disputes, finance, admin).
Server rules: SDKs for Postgres, payment providers and object storage live only in `server/db`, `server/providers`, `server/storage`. The ledger db module is importable only by `server/db` and `server/workers/provider-ops`. Each worker (`notifications`, `audit-publisher`, `provider-ops`, `media-screening`) is isolated from the others.
Adding a new zone, context, surface, or worker needs a human to edit `scripts/check-structure.mjs`.

## One folder per function (`src/domain/<context>/<kebab-name>/`)
- `index.ts`: single-line re-exports only.
- `<name>.ts`: exactly one export, the function, in camelCase.
- `<name>.types.ts`: zod `<Pascal>InputSchema` and `<Pascal>OutputSchema`, plus types `<Pascal>Input` and `<Pascal>Output`.
- `<name>.test.ts`: imports from `./index`, covers every branch.
- `<name>.md`: `## Input`, `## Output`, `## Errors`, `## Example`, tied to the PRD requirement ID.
- One input object parameter, explicit return type, 40 lines, complexity 8, depth 3.
- The function parses its input and its output with its schemas.
- Copy `src/domain/dispute/is-dispute-window-open` when adding a function.

## Types
- No `any`, `as` (except `as const`), non-null `!`, enums, or default exports.
- Untrusted data enters as `unknown` and is parsed with zod. Use `parseJson` from `src/shared/parse-json.ts`, never `JSON.parse`.
- Brand identifiers and validated strings with `.brand<"Name">()`.
- Money is an integer count of minor units (`MinorUnits`). No floats in `domain/ledger`.
- Domain code is deterministic: no `Date`, `Math.random`, `process`, `fetch`, or `console`. Time and randomness arrive as input fields, so a decision replays from recorded inputs.

## Zero comments
- Write zero comments. The only exception is a license or copyright header at the top of a file.
- Explain behavior in types, tests, and the function's `.md`.
- A script, not the linter, enforces this, and it also catches `@ts-*` and lint-disable directives.

## React
- `useEffect` and `useLayoutEffect` are banned in `src/client`. Compute during render or handle it in the event handler.
- Follow the Rules of Hooks. Accessibility violations are errors.

## Documentation first
- Before using a library function, fetch its current docs with Context7, pinned to the version in package.json. Fall back to the vendor's llms.txt or official docs.
- Before calling an internal function, read its `.md` and types. Never guess a signature.
- Update the function's `.md` in the same change as a behavior change.

## Codex rules of engagement
- You edit files and run checks. A human commits, pushes, and merges. Never run `git push`, `gh pr merge`, `gh label`, or `gh api`.
- If a command is blocked by a rule or hook, do not look for another way to run it. Stop and report what was blocked and why.
- `.git/` and `.codex/` are read-only to you by design. Do not try to change them or to add writable roots.
- Do not change the sandbox mode, approval policy, or environment filtering.

## No shortcuts
- Do not edit protected files: lint, tsconfig, vitest, dependency-cruiser, package files, `AGENTS.md` files, `scripts/`, `lint/`, `.github/`, `.husky/`, `.codex/`. If a rule seems wrong, stop and report the rule and why.
- Do not add lint disables, `@ts-*` directives, ignore patterns, or coverage excludes.
- Do not create files outside the zones or add `.js` files.
- Do not delete, skip, or weaken tests. Do not use `it.skip` or `it.only`.
- Do not use `--no-verify`. CI runs the same checks.
- Do not split or rename files only to evade a limit.

## Turning mistakes into checks
1. First time: fix it.
2. Second time: note it here.
3. Third time: propose a check (lint rule, type, structure or code rule) whose message says how to fix the problem. A human approves protected changes.
