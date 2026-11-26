import { prisma } from "../../prisma";

interface ListProductsByCategoryServiceProps {
    category_id: string;
}

export class ListProductsByCategoryService {
    async execute({ category_id }: ListProductsByCategoryServiceProps) {
        return prisma.product.findMany({
            where: { category_id:category_id,
                     disabled: false,
             },
            select: {
                id: true,
                name: true,
                price: true,
                description: true,
                banner: true,
                disabled: true,
                category_id: true,
                createdAt: true,
            },
            orderBy: {
                createdAt: "asc",
            },
        });
    }
}
