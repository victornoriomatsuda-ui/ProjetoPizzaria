import { prisma } from "../../prisma";

interface RemoveItemOrderServiceProps {
    item_id: string;
    order_id: string;
}

export class RemoveItemOrderService {
    async execute({ item_id, order_id }: RemoveItemOrderServiceProps) {
        const itemExists = await prisma.item.findFirst({
            where: {
                id: item_id,
                order_id,
            },
        });

        if (!itemExists) {
            throw new Error("Item não encontrado na order");
        }

        await prisma.item.delete({
            where: {
                id: item_id,
            },
        });

        return { message: "Item removido com sucesso" };
    }
}
