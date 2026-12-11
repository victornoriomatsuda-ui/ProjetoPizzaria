import { prisma } from "../../prisma";
import { expireStalePaymentTransactions } from "../payment/ExpireStalePaymentTransactionsService";

interface itemProps{
    order_id: string;   
    product_id: string;
    amount: number;
}

export class AddItemOrderService{
    async execute ({amount, order_id,product_id} : itemProps){
        await expireStalePaymentTransactions(order_id);
        try {
            const orderExistis = await prisma.order.findFirst({
                where:{
                    id: order_id
                },
                include: {
                    paymentTransactions: {
                        where: { status: { in: ["pending", "failed", "cancelled"] } },
                        select: { id: true },
                    },
                    groupedPaymentTransactions: {
                        where: { status: { in: ["pending", "failed", "cancelled"] } },
                        select: { id: true },
                    },
                },
            })
            
            if(!orderExistis){
                throw new Error("Order não encontrado")
            }
            if (
                orderExistis.paymentTransactions.length > 0 ||
                orderExistis.groupedPaymentTransactions.length > 0
            ) {
                throw new Error("Não é possível alterar um pedido com pagamento pendente");
            }

            const productExists = await prisma.product.findFirst({
                where:{
                    id: product_id,
                    disabled: false,
                }
            })

            if(!productExists){
                console.log(Error)
                throw new Error("Produto não encontrado");
            }

            const addItem = await prisma.item.create({
                data:{
                    order_id: order_id,
                    product_id: product_id,
                    amount: amount,
                },
                select:{
                    id: true,
                    amount: true,
                    order_id: true,
                    product_id: true,
                    createdAt: true,
                    product:{
                        select:{
                            id: true,
                            name: true,
                            price: true,
                            description: true,
                            banner: true,
                        }
                    }
                }
            })

        return addItem;


        } catch (err) {
            console.error(err);
            throw err;
        }
    }
}