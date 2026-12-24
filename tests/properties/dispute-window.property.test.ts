import * as fc from "fast-check";
import { describe, expect, it } from "vitest";

import { isDisputeWindowOpen } from "../../src/domain/dispute/is-dispute-window-open/index";

const time = fc.integer({ min: 0, max: 2 ** 40 });

describe("isDisputeWindowOpen properties", () => {
  it("opens strictly before the deadline and closes at or after it", async () => {
    await fc.assert(
      fc.property(time, time, (acceptedAtMs, deadlineMs) => {
        expect(isDisputeWindowOpen({ acceptedAtMs, deadlineMs })).toBe(acceptedAtMs < deadlineMs);
      }),
      { numRuns: 10000 },
    );
  });

  it("an earlier acceptance is open whenever a later one is open", async () => {
    await fc.assert(
      fc.property(time, time, fc.nat(10000), (deadlineMs, acceptedAtMs, delta) => {
        const later = isDisputeWindowOpen({ acceptedAtMs: acceptedAtMs + delta, deadlineMs });
        const earlier = isDisputeWindowOpen({ acceptedAtMs, deadlineMs });
        expect(!later || earlier).toBe(true);
      }),
      { numRuns: 10000 },
    );
  });
});
