import { compare } from "bcryptjs";
import { prisma } from "../../prisma";
import { sign } from "jsonwebtoken";


interface AuthUserServiceProps{
    email: string;
    password: string;
}

export class AuthUserService{
    async execute({email, password}: AuthUserServiceProps){
        const userExist = await prisma.user.findFirst({
            where:{
                email:email
            }
        })
        if (!userExist){
            throw new Error("Email/senha obrigatório");
        }

        const passwordMatch = await compare(password,userExist.password)

        if(!passwordMatch){
            throw new Error("Email/senha obrigatório");
        }

        const token = sign({
            name: userExist.name,
            email:userExist.email,
        },process.env.JWT_SECRET as string, {
            subject: userExist.id,
            expiresIn:"30d"
        })

        return{
            id:userExist.id,
            name:userExist.name,
            email:userExist.email,
            role:userExist.role,
            token:token,
        }
    }
}