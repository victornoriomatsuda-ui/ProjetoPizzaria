"use client"

import { Trash2 } from "lucide-react"
import { Button } from "../ui/button"
import { DeleteProductAction } from "@/actions/products";
import { useRouter } from "next/navigation";

interface DeleteProductButtonProps{
    productId: string;
}

export function DeleteProductButton( {productId } : DeleteProductButtonProps){

    const router = useRouter();

    async function handleDeleteProduct(){
        const result = await DeleteProductAction(productId);

        if(result.success){
            router.refresh();
            return;
        }
    }

    return(
        <Button className= "h-11" onClick={handleDeleteProduct}>
            <Trash2 className="size-9 p-1 "/>
        </Button>
    )
}