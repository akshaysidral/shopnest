import { z } from "zod";

export const productSearchSchema = z.object({
  q: z.string().optional(),
});
