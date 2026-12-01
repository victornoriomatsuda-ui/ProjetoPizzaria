import { z } from "zod";

export const CreateOrderSchema = z.object({
    body: z.object({
        table: z.number().int().positive(),
    }),
});

export const  addItemSchema = z.object({
    body: z.object({
        order_id: z.string().min(1),
        product_id: z.string().min(1),
        amount: z.number().int().positive(),
    })
})

export const removeItemSchema = z.object({
    body: z.object({
        item_id: z.string().min(1),
        order_id: z.string().min(1),
    }),
});

export const sendOrderSchema = z.object({
    body: z.object({
        order_id: z.string().min(1)
    }),
});
