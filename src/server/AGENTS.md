# Server zone
Node code: `api`, `db`, `providers`, `storage`, `workers/<name>`.
- Postgres, payment-provider and storage SDKs are imported only in `db`, `providers`, and `storage`.
- `db/ledger` is importable only by `db` and `workers/provider-ops`.
- Workers never import each other. Communicate through the outbox.
- Deny by default. Check object ownership and role on every API and storage access.
- Commit each state change and its audit event in one transaction. Commit the attempt and outbox event before dispatching to a provider.
- A timeout or inconclusive provider response puts the attempt on hold. Never report it as paid or refunded.
