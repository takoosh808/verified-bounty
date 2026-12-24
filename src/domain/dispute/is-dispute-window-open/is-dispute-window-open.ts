import type { IsDisputeWindowOpenInput, IsDisputeWindowOpenOutput } from "./is-dispute-window-open.types";
import { IsDisputeWindowOpenInputSchema, IsDisputeWindowOpenOutputSchema } from "./is-dispute-window-open.types";

export function isDisputeWindowOpen(input: IsDisputeWindowOpenInput): IsDisputeWindowOpenOutput {
  const parsed = IsDisputeWindowOpenInputSchema.parse(input);
  return IsDisputeWindowOpenOutputSchema.parse(parsed.acceptedAtMs < parsed.deadlineMs);
}
