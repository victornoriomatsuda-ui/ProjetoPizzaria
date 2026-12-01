"use client"

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Upload } from "lucide-react";
import { createProductAction } from "@/actions/products";
import { Category } from "@/lib/types";
import { Button } from "../ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog";
import { Input } from "../ui/input";
import { Label } from "../ui/label";

interface ProductFormProps {
    categories: Category[];
}

export function ProductForm({ categories }: ProductFormProps) {
    const router = useRouter();
    const [open, setOpen] = useState(false);
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [priceValue, setPriceValue] = useState("");
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [imageFile , setImageFile] = useState<File | null>(null);

    async function handleCreateProduct(event: React.SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        setError("");
        setIsSubmitting(true);

        try {
            const form = event.currentTarget;
            const formData = new FormData(form);
            formData.set("price", priceValue.replace(/\D/g, ""));
            if (imageFile) formData.set("file", imageFile);
            const result = await createProductAction(formData);

            if (result.success) {
                setOpen(false);
                form.reset();
                setPriceValue("");
                clearImage();
                router.refresh();
                return;
            }

            setError(result.error);
        } finally {
            setIsSubmitting(false);
        }
    }

    function formatToBrl(value:string){
        const numbers = value.replace(/\D/g,"")

        if(!numbers) return "";

        const amount = parseInt(numbers) / 100;

        return amount.toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        })
    }

    function handlePriceChange(e: React.ChangeEvent<HTMLInputElement>){
    
        const formatted = formatToBrl(e.target.value);
        setPriceValue(formatted);
    }

    function handleImageChange(e: React.ChangeEvent<HTMLInputElement>){
        const file = e.target.files?.[0]

        if(file){
            if(file.size > 5 * 1024 * 1024){
                return;
            }

            setImageFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result as string)
            }

            reader.readAsDataURL(file);
        }
    }

    function clearImage(){
        setImageFile(null);
        setImagePreview(null);
    }

    return (
        <Dialog
            open={open}
            onOpenChange={(nextOpen) => {
                setOpen(nextOpen);
                if (nextOpen) setError("");
            }}
        >
            <DialogTrigger className="font-semibold bg-chart-3 border-2 rounded-xl p-3 flex">
                <Plus />
                Novo Produto
            </DialogTrigger>

            <DialogContent className="bg-chart-5 p-6 text-white">
                <DialogHeader>
                    <DialogTitle className="font-bold text-2xl">
                        Criar Produto
                    </DialogTitle>
                    <DialogDescription>
                        Preencha os dados do novo produto
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleCreateProduct} className="space-y-4">
                    <div>
                        <Label htmlFor="name" className="mb-2">
                            Nome do produto
                        </Label>
                        <Input
                            id="name"
                            name="name"
                            required
                            className="text-white bg-chart-4"
                            placeholder="Digite o nome do produto"
                        />
                    </div>

                    <div>
                        <Label htmlFor="price" className="mb-2">
                            Preço
                        </Label>
                        <Input
                            id="price"
                            name="price"
                            type="text"
                            required
                            className="text-white bg-chart-4"
                            placeholder="Ex.: 45,00"
                            value={priceValue}
                            onChange={handlePriceChange}
                        />
                    </div>

                    <div>
                        <Label htmlFor="description" className="mb-2">
                            Descrição
                        </Label>
                        <Input
                            id="description"
                            name="description"
                            required
                            className="text-white bg-chart-4"
                            placeholder="Descreva o produto"
                        />
                    </div>

                    <div>
                        <Label htmlFor="category_id" className="mb-2">
                            Categoria
                        </Label>
                        <select
                            id="category_id"
                            name="category_id"
                            required
                            defaultValue=""
                            className="h-10 w-full rounded-lg border border-input bg-chart-4 px-2.5 text-sm text-white"
                        >
                            <option value="" disabled>
                                Selecione uma categoria
                            </option>
                            {categories.map((category) => (
                                <option key={category.id} value={category.id} className="text-white border-2 hover:bg-chart-5">
                                    {category.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="file" className="mb-2">
                            Imagem do produto (JPG ou PNG, até 5 MB)
                        </Label>
                        {imagePreview ? (
                            <div className="relative">
                                <img
                                src={imagePreview}
                                alt="preview da imagem"
                                className="object-cover z-10 "
                                />

                                <Button
                                type="button"
                                variant="destructive"
                                onClick={clearImage}
                                className="absolute top-2 left-2 z-20 font-bold"
                                >Excluir
                                </Button>
                                
                            </div>
                        ):(
                            <div className=" rounded-md items-center justify-center">
                                
                                <Label htmlFor="file" className="border-2 border-dashed p-8 flex flex-col hover:cursor-pointer">
                                    <Upload className="mx-auto text-gray mb-2"/>Clique para selecionar uma imagem
                                </Label>
                                <Input
                                 id="file"
                                 name="file"
                                 type="file"
                                 accept="image/jpeg, image/jpg, image/png"
                                 onChange={handleImageChange}
                                 required
                                 className="hidden"
                                />
                            </div>
                        )}
                    </div>

                    {error && (
                        <p role="alert" className="text-sm text-red-300">
                            {error}
                        </p>
                    )}

                    <Button type="submit" disabled={isSubmitting || categories.length === 0} className="text-white w-full font-bold">
                        {isSubmitting ? "Criando..." : "Criar"}
                    </Button>
                    {categories.length === 0 && (
                        <p className="text-sm text-gray-300">
                            Cadastre uma categoria antes de criar um produto.
                        </p>
                    )}
                </form>
            </DialogContent>
        </Dialog>
    );
}
