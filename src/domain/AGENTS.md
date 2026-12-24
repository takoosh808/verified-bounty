# Domain zone
Pure logic only. One folder per function under `src/domain/<context>/`. Contexts: bounty, eligibility, consent, claim, screening, playback, decision, dispute, award, ledger, audit, access.
- Allowed imports: `shared`, `contracts/common`, zod, other functions through their `index.ts`.
- No Node, DOM, react, db, or provider code. No `Date`, `Math.random`, `fetch`, or `process`: pass them in as input fields.
- Every function: one input object, parsed input and output, 100% test coverage, and a `.md` naming its PRD requirement ID.
- `ledger`: integer minor units only. Every posting balances within a currency. Corrections are compensating entries.
