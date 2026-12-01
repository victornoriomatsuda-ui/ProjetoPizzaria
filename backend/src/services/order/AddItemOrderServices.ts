import { prisma } from "../../prisma";

interface itemProps{
    order_id: string;   
    product_id: string;
    amount: number;
}

export class AddItemOrderService{
    async execute ({amount, order_id,product_id} : itemProps){
        try {
            const orderExistis = await prisma.order.findFirst({
                where:{
                    id: order_id
                }
            })
            
            if(!orderExistis){
                throw new Error("Order não encontrado")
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
            console.log(err)
            throw new Error("Erro ao adicionar item")
        }
    }
}