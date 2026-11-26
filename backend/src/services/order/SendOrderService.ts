import { prisma } from "../../prisma";

interface SendOrderServiceProps{
    order_id: string;
}
export class SendOrderService{

    async execute({order_id}: SendOrderServiceProps){
        try {
            const order = await prisma.order.findFirst({
                where:{
                    id: order_id
                }
            })
            if(!order){
                throw new Error("Pedido não encontrado")
            }

            const updateOrder = await prisma.order.update({
                where:{
                    id: order_id
                },
                data:{
                    draft: false
                },
                select:{
                    id: true,
                    table: true,
                    draft: true,
                    status: true,
                    createdAt: true,
                    updatedAt: true,
                }
            })
            return updateOrder;
            
        } catch (error) {
            console.log(error)
            throw new Error ("erro ao mandar uma order")
        }
    }
}