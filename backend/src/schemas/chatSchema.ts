import { z } from "zod";

export const chatMessageBodySchema = z.object({
  content: z.string(),
});

export const chatHistoryQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).optional(),
  before: z.string().uuid().optional(),
});

export const chatReadBodySchema = z.object({
  lastReadMessageId: z.string().uuid(),
});

export const chatMessageRequestSchema = z.object({
  body: chatMessageBodySchema,
});

export const chatHistoryRequestSchema = z.object({
  query: chatHistoryQuerySchema,
});

export const chatReadRequestSchema = z.object({
  body: chatReadBodySchema,
});
