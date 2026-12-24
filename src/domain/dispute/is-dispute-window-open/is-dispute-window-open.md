# isDisputeWindowOpen

Decides whether a dispute was accepted inside the challenge window (FR-DIS-01).

## Input
- `acceptedAtMs`: when the dispute was accepted, in epoch milliseconds from the authoritative receipt clock.
- `deadlineMs`: the displayed deadline, in epoch milliseconds.

## Output
`true` when the dispute was accepted strictly before the deadline. A dispute accepted exactly at the deadline is late.

## Errors
Throws a `ZodError` when a time is negative, fractional, or missing, or when unknown fields are present.

## Example
`isDisputeWindowOpen({ acceptedAtMs: 1000, deadlineMs: 1000 })` returns `false`.
