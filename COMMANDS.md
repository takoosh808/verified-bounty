# Commands

## Everyday
| Task | Command |
|---|---|
| Everything CI runs | `npm run verify` |
| Typecheck only | `npm run typecheck` |
| Lint only (Oxlint, warnings denied) | `npm run lint` |
| Structure check | `npm run check:structure` |
| AST checks | `npm run check:code` |
| Import graph | `npm run deps` |
| Unit tests | `npm test` |
| Property tests (G2) | `npm run test:properties` |
| Mutation score (G1) | `npm run test:mutation` |
| Self-test the guards | `npm run lint:rules && npm run lint:plugin` |

## Adding a domain function
1. `mkdir -p src/domain/<context>/<kebab-name>`
2. `cp -r src/domain/dispute/is-dispute-window-open/. src/domain/<context>/<kebab-name>/`
3. Rename the five files to match the folder name. Keep `index.ts` and the `.md`.
4. Write the schemas first in `<name>.types.ts`.
5. Implement `<name>.ts`: one export, one input object, parse input and output, explicit return type.
6. Add tests importing from `./index`, covering every branch.
7. Add `tests/properties/<name>.property.test.ts` when the function has an invariant.
8. Fill the `.md` and name its PRD requirement ID.
9. `npm run check:structure && npm run verify`

## Adding a zone, context, surface, or worker
Needs a human. Edit `scripts/check-structure.mjs`, `.dependency-cruiser.cjs`, the matching `tsconfig.*.json`, and the zone `AGENTS.md`. All are protected files, so the PR needs the `protected-change-approved` label.

## Changing a rule
1. Change `lint/bounty-plugin.js` or `.oxlintrc.json`.
2. Add a case to `scripts/verify-rules.mjs` or `lint/bounty-plugin.test.mjs`.
3. `npm run lint:rules && npm run lint:plugin`
4. Open a PR touching only protected files, with the label and a Code Owner review.

## First run
```
npm install
npm run prepare
npm run lint:rules
npm run lint:plugin
npm run verify
```
