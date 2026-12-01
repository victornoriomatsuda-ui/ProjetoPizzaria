import { prisma } from "../../prisma";

interface ListProductsServiceProps {
    disabled: boolean;
}

export class ListProductsService {
    async execute({ disabled }: ListProductsServiceProps) {
        return prisma.product.findMany({
            where: { disabled },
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
