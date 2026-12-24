import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

type Posting = { reserved: number; payable: number; pending: number; delivered: number; refunded: number };
type Step = "authorize" | "dispatch" | "confirm" | "timeout" | "refund";
type Move = { from: keyof Posting; to: keyof Posting } | null;

const moves: Record<Step, Move> = {
  authorize: { from: "reserved", to: "payable" },
  dispatch: { from: "payable", to: "pending" },
  confirm: { from: "pending", to: "delivered" },
  refund: { from: "reserved", to: "refunded" },
  timeout: null,
};

const principal = (posting: Posting): number =>
  posting.reserved + posting.payable + posting.pending + posting.delivered + posting.refunded;

const transition = (posting: Posting, step: Step, amount: number): Posting => {
  const move = moves[step];
  if (move === null || posting[move.from] < amount) return posting;
  return { ...posting, [move.from]: posting[move.from] - amount, [move.to]: posting[move.to] + amount };
};

describe("ledger conservation properties", () => {
  it("keeps the principal constant and balances non-negative across any step sequence", async () => {
    await fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 10000000 }),
        fc.array(fc.constantFrom<Step>("authorize", "dispatch", "confirm", "timeout", "refund"), { maxLength: 20 }),
        (amount, steps) => {
          let posting: Posting = { reserved: amount, payable: 0, pending: 0, delivered: 0, refunded: 0 };
          for (const step of steps) {
            posting = transition(posting, step, amount);
            expect(principal(posting)).toBe(amount);
            for (const balance of Object.values(posting)) expect(Number.isInteger(balance)).toBe(true);
            expect(Math.min(...Object.values(posting))).toBeGreaterThanOrEqual(0);
          }
        },
      ),
      { numRuns: 10000 },
    );
  });
});
