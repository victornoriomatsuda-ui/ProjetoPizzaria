import { prisma } from "../../prisma";

export class ListCategoryService {
    async execute() {
        return prisma.category.findMany({
            select: {
                id: true,
                name: true,
                createdAt: true,
            },
            orderBy: {
                createdAt: "asc",
            },
        });
    }
}
