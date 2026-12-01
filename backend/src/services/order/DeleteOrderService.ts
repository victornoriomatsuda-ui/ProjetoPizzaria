import { prisma } from "../../prisma";

interface DeleteOrderServiceProps{
    order_id: string;
}
export class DeleteOrderService{

    async execute({order_id}: DeleteOrderServiceProps){
        try {
            const order = await prisma.order.findFirst({
                where:{
                    id: order_id
                }
            })
            if(!order){
                throw new Error("Pedido não encontrado")
            }

            await prisma.order.delete({
                where:{
                    id: order_id
                }               
            })
            
        } catch (error) {
            console.log(error)
            throw new Error ("erro ao deletar uma order")
        }
    }
}