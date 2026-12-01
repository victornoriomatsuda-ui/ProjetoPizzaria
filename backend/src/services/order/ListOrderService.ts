import { prisma } from "../../prisma";

interface ListOrdersServiceProps{
    draft?:string;
}
export class ListOrdersService{
    async execute({draft}:ListOrdersServiceProps){
        const orders = await prisma.order.findMany({
            where:{
                draft: draft === "true" ? true : false
            },
            select:{
                id:true,
                table:true,
                draft:true,
                status:true,
                createdAt:true,
                items:{
                    select:{
                        id:true,
                        amount:true,
                        product:{
                            select:{
                                id: true,
                                name: true,
                                price: true,
                                description: true,
                                banner:true,
                            }
                        }
                    }
                }

            }
        })
        return orders;


    }
}