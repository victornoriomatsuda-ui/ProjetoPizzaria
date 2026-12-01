"use client"

import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog";
import { Plus } from "lucide-react";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { createCategoryAction } from "@/actions/categories";
import { useRouter } from "next/navigation";

export function CategoryForm(){

    const [ open, setOpen ] = useState(false);
    const router = useRouter();

    async function handleCreateCategory(e: React.SubmitEvent<HTMLFormElement>){
        e.preventDefault();

        const formData = new FormData(e.currentTarget)
        const result = await createCategoryAction(formData)

        if(result.success){
            setOpen(false);
            router.refresh();
            return;
        }
    }

    return(
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger className="font-semibold bg-chart-3 border-2 rounded-xl p-3 flex">
                <Plus/>
                Nova Categoria
            </DialogTrigger>

            <DialogContent className="bg-chart-5 p-6 text-white">
                <DialogHeader>
                    <DialogTitle className="font-bold text-2xl">
                        Criar Categoria
                    </DialogTitle>
                    <DialogDescription className="">
                        Criando nova categoria
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleCreateCategory} className="space-y-4">
                    <div>
                        <Label htmlFor="category" className="mb-4">
                            Nome da categoria
                        </Label>
                        <Input
                        id="name"
                        name="name"
                        required
                        className="text-white bg-chart-4"
                        placeholder="Digite o nome da categoria"
                        >
                        </Input>
                    </div>
                    <Button type="submit" className="text-white w-full font-bold text-1xl">
                        Criar
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    )
}