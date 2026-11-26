import { z } from 'zod'

export const createUserSchema = z.object({
    body:z.object({
        name:z.string(),
        email:z.email({error:'precisa ser um email válido'}),
        password: z.string().min(6,{error:'A senha deve ter no mínimo 6 caracteres'}),
    })
})

export const authUserSchema = z.object({
    body:z.object({
        email:z.email({error:'precisa ser um email válido'}),
        password: z.string({error:'A senha é obrigatória'}),
    })
})