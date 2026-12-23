import { z } from "zod";

export const CreateOrderSchema = z.object({
    body: z.union([
        z.object({
            table: z.number().int().positive(),
        }).strict(),
        z.object({
            delivery: z.literal(true),
            address: z.string().trim().min(1),
        }).strict(),
    ]),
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

export const createCheckoutSchema = z.object({
    body: z.object({
        order_id: z.string().min(1).optional(),
        order_ids: z.array(z.string().min(1)).min(1).optional(),
    }).refine(({ order_id, order_ids }) => Boolean(order_id) !== Boolean(order_ids)),
});
