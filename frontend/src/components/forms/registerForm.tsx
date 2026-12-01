'use client';

import Link from "next/link";
import { Button } from "../ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { useActionState, useEffect } from "react";
import { RegisterAction } from "@/actions/auth";
import { useRouter } from "next/navigation";


export function RegisterForm(){
    const [state, formAction, isPending] = useActionState(RegisterAction, null);
    const router = useRouter();
    useEffect(() =>{
        if(state?.success && state?.redirectTo){
            router.replace(state?.redirectTo);
        }
    }, [state, router])

    return(
        <div>
            <Card className="bg-chart-2 w-full max-w-md mx-auto">
                <CardHeader>
                    <CardTitle className="text-white text-center text-3xl font-semibold sm:text-4xl">
                        Pizzaria
                    </CardTitle>
                    <CardDescription className="text-white text-center text-2xl pt-5 font-serif">Crie a sua conta</CardDescription>
                </CardHeader>
                <CardContent>
                    <form className="space-y-4" action={formAction}>
                        <div className="space-y-2">
                            <Label 
                            htmlFor="name"
                            className="font-bold"
                            >Nome</Label>
                            <Input 
                            type="text" 
                            id="name" 
                            name="name"
                            placeholder="Nome"
                            className="text-white bg-chart-5 border border-chart-4"
                            ></Input>
                        </div>
                        <div className="space-y-2">
                            <Label 
                            htmlFor="email"
                            className="font-bold"
                            >Email</Label>
                            <Input 
                            type="email" 
                            id="email" 
                            name="email" 
                            placeholder="Email"
                            className="text-white bg-chart-5 border border-chart-4"
                            ></Input>
                        </div>
                        <div className="space-y-2">
                            <Label 
                            htmlFor="password"
                            className="font-bold"
                            >Senha</Label>
                            <Input 
                            type="password" 
                            id="password" 
                            name="password" 
                            placeholder="Digite sua senha"
                            className="text-white bg-chart-5 border border-chart-4"
                            ></Input>
                        </div>
                        <Button type="submit" className="w-full text-white bg-chart-5 font-bold py-5 my-4">
                            {isPending ? "Criando ..." : "Criar conta"}
                        </Button>

                        <p className="text-center ">Já tem uma conta?
                             <Link href="/login" className="text-chart-6 font-semibold mx-1">Faça o login</Link>
                        </p>
                    </form>
                </CardContent>
            </Card>
        </div>
    )
}