"use client";

import { Trash2 } from "lucide-react";
import { Button } from "../ui/button";
import { DeleteProductAction } from "@/actions/products";
import { useRouter } from "next/navigation";

interface DeleteProductButtonProps {
  productId: string;
}

export function DeleteProductButton({ productId }: DeleteProductButtonProps) {
  const router = useRouter();

  async function handleDeleteProduct() {
    const result = await DeleteProductAction(productId);

    if (result.success) {
      router.refresh();
      return;
    }
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label="Excluir produto"
      onClick={handleDeleteProduct}
      className="shrink-0 rounded-md w-12 bg-[#dc2626] text-[#f3f4f6]] hover:bg-[#dc2626] hover:text-white"
    >
      <Trash2 className="size-4" aria-hidden="true" />
    </Button>
  );
}
