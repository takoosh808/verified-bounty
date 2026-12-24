import { z } from "zod";

export const MinorUnitsSchema = z.number().int().nonnegative().brand<"MinorUnits">();

export type MinorUnits = z.infer<typeof MinorUnitsSchema>;
