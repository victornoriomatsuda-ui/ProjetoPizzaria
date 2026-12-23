import { prisma } from "../../prisma";

type CreateOrderServiceProps =
    | { table: number }
    | { delivery: true; address: string };

export class CreateOrderService {
    async execute(input: CreateOrderServiceProps) {
        const data = "table" in input
            ? { table: input.table, delivery: false }
            : { table: null, delivery: true, address: input.address.trim() };

        return prisma.order.create({
            data,
            select: {
                id: true,
                table: true,
                address: true,
                delivery: true,
                status: true,
                draft: true,
                createdAt: true,
            },
        });
    }
}
