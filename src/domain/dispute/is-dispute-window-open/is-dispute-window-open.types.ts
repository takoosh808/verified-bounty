import { z } from "zod";

export const IsDisputeWindowOpenInputSchema = z
  .object({
    acceptedAtMs: z.number().int().nonnegative(),
    deadlineMs: z.number().int().nonnegative(),
  })
  .strict();

export const IsDisputeWindowOpenOutputSchema = z.boolean();

export type IsDisputeWindowOpenInput = z.infer<typeof IsDisputeWindowOpenInputSchema>;
export type IsDisputeWindowOpenOutput = z.infer<typeof IsDisputeWindowOpenOutputSchema>;
