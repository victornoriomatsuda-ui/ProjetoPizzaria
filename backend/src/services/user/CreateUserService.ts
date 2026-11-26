import { hash } from "bcryptjs";
import { prisma } from "../../prisma";


interface CreateUserProps{
    name: string;
    email: string;
    password: string;
}

export class CreateUserService{
    async execute({ name, email, password }:CreateUserProps){

        const userAlreadyExist = await prisma.user.findFirst({
            where:{
                email:email
            }
        })

        if(userAlreadyExist){
            throw new Error("Este email já está sendo usado")
        }

        const passwordHash = await hash(password, 8)

        const user = await prisma.user.create({
            data:{
                name: name,
                email:email,
                password:passwordHash,
            },
            select:{
                id:true,
                name:true,
                email:true,
                role: true,
                createdAt: true,
            },
        });
        return user;
    }
}
