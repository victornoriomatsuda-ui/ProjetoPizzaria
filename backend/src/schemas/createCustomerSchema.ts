import { z } from "zod";
import { normalizeBrazilianPhone } from "../utils/phone";

const customerPhoneSchema = z
  .string()
  .trim()
  .transform(normalizeBrazilianPhone)
  .refine((phone): phone is string => phone !== null, {
    message: "Telefone brasileiro inválido",
  });

export const createCustomerSchema = z.object({
  body: z
    .object({
      phone: customerPhoneSchema,
      address: z.string().trim().min(1).max(500),
    })
    .strict(),
});

export const getCustomerSchema = z.object({
  query: z.object({
    phone: customerPhoneSchema,
  }),
});
