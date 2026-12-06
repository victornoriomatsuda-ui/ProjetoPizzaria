import { Suspense } from "react";
import { ProductCatalog } from "@/components/dashboard/productCatalog";
import { ProductForm } from "@/components/dashboard/productForm";
import { Button } from "@/components/ui/button";
import { apiClient } from "@/lib/api";
import { getToken } from "@/lib/auth";
import { Category, Product } from "@/lib/types";
import { Plus } from "lucide-react";

export default function Products() {
  return (
    <Suspense fallback={<ProductsLoading />}>
      <ProductsContent />
    </Suspense>
  );
}

async function ProductsContent() {
  const token = await getToken();
  const [products, categories] = await Promise.all([
    apiClient<Product[]>("/products", { token: token! }),
    apiClient<Category[]>("/category", { token: token! }),
  ]);

  return (
    <section className="space-y-5 text-[#f4f4f5]">
      <header className="flex flex-col gap-3 border-b border-[#323236] pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">
            Produtos
          </h1>
          <span className="rounded-md bg-[#2e2e32] px-2.5 py-1 font-mono text-xs tabular-nums text-[#d4d4d8]">
            {products.length}{" "}
            {products.length >= 1 ? "cadastrado" : "cadastrados"}
          </span>
        </div>
        <ProductForm categories={categories} />
      </header>

      <ProductCatalog products={products} categories={categories} />
    </section>
  );
}

function ProductsLoading() {
  return (
    <section className="space-y-5 text-[#f4f4f5]" aria-busy="true">
      <header className="flex flex-col gap-3 border-b border-[#323236] pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">
            Produtos
          </h1>
          <span className="rounded-md bg-[#2e2e32] px-2.5 py-1 text-xs text-[#a1a1aa]">
            Carregando...
          </span>
        </div>
        <Button
          type="button"
          disabled
          className="inline-flex items-center gap-2 bg-[#dc2626] text-white"
        >
          <Plus className="size-4" aria-hidden="true" />
          Novo produto
        </Button>
      </header>
      <p className="py-8 text-center text-sm text-[#a1a1aa]" role="status">
        Carregando produtos...
      </p>
    </section>
  );
}
