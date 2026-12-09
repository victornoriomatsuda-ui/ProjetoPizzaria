import { prisma } from "../../prisma";

interface DetailOrderServiceProps {
    order_id: string;
}

export class DetailOrderService {
    async execute({ order_id }: DetailOrderServiceProps) {
        const order = await prisma.order.findUnique({
            where: {
                id: order_id,
            },
            select: {
                id: true,
                table: true,
                status: true,
                draft: true,
                paymentStatus: true,
                paymentMethod: true,
                createdAt: true,
                updatedAt: true,
                items: {
                    select: {
                        id: true,
                        amount: true,
                        createdAt: true,
                        updatedAt: true,
                        product: {
                            select: {
                                id: true,
                                name: true,
                                price: true,
                                description: true,
                                banner: true,
                            },
                        },
                    },
                },
            },
        });

        if (!order) {
            throw new Error("Order não encontrada");
        }

        return order;
    }
}
