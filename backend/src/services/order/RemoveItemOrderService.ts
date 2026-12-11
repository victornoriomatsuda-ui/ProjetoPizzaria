import { prisma } from "../../prisma";
import { expireStalePaymentTransactions } from "../payment/ExpireStalePaymentTransactionsService";

interface RemoveItemOrderServiceProps {
    item_id: string;
    order_id: string;
}

export class RemoveItemOrderService {
    async execute({ item_id, order_id }: RemoveItemOrderServiceProps) {
        await expireStalePaymentTransactions(order_id);
        const itemExists = await prisma.item.findFirst({
            where: {
                id: item_id,
                order_id,
            },
            include: {
                order: {
                    select: {
                        paymentTransactions: {
                            where: { status: { in: ["pending", "failed", "cancelled"] } },
                            select: { id: true },
                        },
                        groupedPaymentTransactions: {
                            where: { status: { in: ["pending", "failed", "cancelled"] } },
                            select: { id: true },
                        },
                    },
                },
            },
        });

        if (!itemExists) {
            throw new Error("Item não encontrado na order");
        }
        if (
            itemExists.order.paymentTransactions.length > 0 ||
            itemExists.order.groupedPaymentTransactions.length > 0
        ) {
            throw new Error("Não é possível alterar um pedido com pagamento pendente");
        }

        await prisma.item.delete({
            where: {
                id: item_id,
            },
        });

        return { message: "Item removido com sucesso" };
    }
}
