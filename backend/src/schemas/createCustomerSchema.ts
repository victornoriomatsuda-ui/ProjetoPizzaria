import { z } from "zod";

export const createCustomerSchema = z.object({
  body: z.object({
    phone: z.string(),
    address: z.string(),
  }),
});
