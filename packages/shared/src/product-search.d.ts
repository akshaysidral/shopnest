import { z } from "zod";

export declare const productSearchSchema: z.ZodObject<{
  q: z.ZodOptional<z.ZodString>;
}>;

export type ProductSearchQuery = z.infer<typeof productSearchSchema>;
