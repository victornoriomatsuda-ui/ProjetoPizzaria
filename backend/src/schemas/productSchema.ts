import { z } from 'zod'

export const CreateProductSchema = z.object({
    body: z.object({
        name: z.string(),
        price: z.string().regex(/^\d+$/),
        description: z.string(),
        category_id: z.string().min(1,{error: "Categoria é obrigatória"}),
    })
});

export const ListProductsSchema = z.object({
    query: z.object({
        disabled: z.enum(["true", "false"]).optional(),
    }),
});

export const ListProductsByCategorySchema = z.object({
    query: z.object({
        category_id: z.string().min(1, { error: "Categoria é obrigatória" }),
    }),
});