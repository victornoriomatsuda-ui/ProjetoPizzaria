import { prisma } from "../../prisma";

interface CreateOrderServiceProps {
    table: number;
}

export class CreateOrderService {
    async execute({ table }: CreateOrderServiceProps) {
        return prisma.order.create({
            data: { table },
            select: {
                id: true,
                table: true,
                status: true,
                draft: true,
                createdAt: true,
            },
        });
    }
}
