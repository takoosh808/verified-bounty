import { describe, expect, it } from "vitest";

import { isDisputeWindowOpen } from "./index";

describe("isDisputeWindowOpen", () => {
  it("accepts a dispute before the deadline", () => {
    expect(isDisputeWindowOpen({ acceptedAtMs: 999, deadlineMs: 1000 })).toBe(true);
  });

  it("treats a dispute accepted exactly at the deadline as late", () => {
    expect(isDisputeWindowOpen({ acceptedAtMs: 1000, deadlineMs: 1000 })).toBe(false);
  });

  it("rejects a dispute after the deadline", () => {
    expect(isDisputeWindowOpen({ acceptedAtMs: 1001, deadlineMs: 1000 })).toBe(false);
  });

  it("rejects negative times", () => {
    expect(() => isDisputeWindowOpen({ acceptedAtMs: -1, deadlineMs: 1000 })).toThrow();
  });
});
