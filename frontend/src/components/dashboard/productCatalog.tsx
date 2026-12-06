"use client";

import { DeleteProductButton } from "@/components/dashboard/deleteProducButton";
import { Card } from "@/components/ui/card";
import { Category, Product } from "@/lib/types";
import { useState } from "react";

interface ProductCatalogProps {
  products: Product[];
  categories: Category[];
}

export function ProductCatalog({ products, categories }: ProductCatalogProps) {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const categoryNames = new Map(
    categories.map((category) => [category.id, category.name]),
  );
  const categoryCounts = products.reduce((counts, product) => {
    counts.set(product.category_id, (counts.get(product.category_id) ?? 0) + 1);
    return counts;
  }, new Map<string, number>());
  const visibleProducts =
    selectedCategory === null
      ? products
      : products.filter((product) => product.category_id === selectedCategory);

  return (
    <div className="grid gap-5 lg:grid-cols-[11rem_minmax(0,1fr)]">
      <aside className="flex min-w-0 flex-col gap-3 lg:sticky lg:top-4 lg:self-start">
        <h2 className="font-heading text-sm font-semibold text-[#f4f4f5]">
          Categorias
        </h2>
        <div
          className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0"
          role="group"
          aria-label="Filtrar produtos por categoria"
        >
          <button
            type="button"
            aria-pressed={selectedCategory === null}
            onClick={() => setSelectedCategory(null)}
            className={`flex shrink-0 items-center justify-between gap-3 rounded-md border px-3 py-2 text-left text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white lg:w-full ${
              selectedCategory === null
                ? "border-[#dc2626] bg-[#dc2626] text-white"
                : "border-[#323236] bg-[#2e2e32] text-[#e4e4e7] hover:bg-[#3b3b40]"
            }`}
          >
            <span>Todos os produtos</span>
            <span className="font-mono tabular-nums">{products.length}</span>
          </button>
          {categories.map((category) => {
            const isSelected = selectedCategory === category.id;

            return (
              <button
                type="button"
                key={category.id}
                aria-pressed={isSelected}
                onClick={() => setSelectedCategory(category.id)}
                className={`flex shrink-0 items-center justify-between gap-3 rounded-md border px-3 py-2 text-left text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white lg:w-full ${
                  isSelected
                    ? "border-[#dc2626] bg-[#dc2626] text-white"
                    : "border-[#323236] text-[#a1a1aa] hover:bg-[#2e2e32] hover:text-[#f4f4f5]"
                }`}
              >
                <span className="truncate">{category.name}</span>
                <span className="font-mono tabular-nums">
                  {categoryCounts.get(category.id) ?? 0}
                </span>
              </button>
            );
          })}
        </div>
      </aside>

      <div className="min-w-0">
        {visibleProducts.length === 0 ? (
          <div className="rounded-md border border-dashed border-[#424247] px-5 py-12 text-center">
            <p className="font-heading text-lg font-semibold text-[#f4f4f5]">
              {products.length === 0
                ? "Nenhum produto cadastrado"
                : "Nenhum produto nesta categoria"}
            </p>
            <p className="mt-1 text-sm text-[#a1a1aa]">
              {products.length === 0
                ? "Cadastre um produto para começar seu catálogo."
                : "Escolha outra categoria para ver os produtos."}
            </p>
            {selectedCategory !== null && (
              <button
                type="button"
                onClick={() => setSelectedCategory(null)}
                className="mt-4 rounded px-2 py-1 text-sm font-semibold text-[#fca5a5] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Ver todos os produtos
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 2xl:grid-cols-3">
            {visibleProducts.map((product) => (
              <Card
                key={product.id}
                className="h-full gap-0 rounded-3xl border-2 border-[#e5e7eb] bg-white py-0 text-[#18181b] shadow-none ring-0"
              >
                <img
                  src={product.banner}
                  alt={product.name}
                  loading="lazy"
                  decoding="async"
                  className="h-48 w-full object-cover"
                />
                <div className="flex flex-1 flex-col justify-between gap-4 p-4">
                  <div className="flex flex-col gap-2">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="min-w-0 font-heading text-base font-bold leading-5 text-[#18181b]">
                        {product.name}
                      </h3>
                      <span className="shrink-0 font-mono text-sm font-semibold tabular-nums text-[#18181b]">
                        {(product.price / 100).toLocaleString("pt-BR", {
                          style: "currency",
                          currency: "BRL",
                        })}
                      </span>
                    </div>
                    <p className="line-clamp-2 min-h-10 text-sm leading-5 text-[#52525b]">
                      {product.description}
                    </p>
                  </div>

                  <footer className="flex min-w-0 items-center justify-end gap-3 border-t border-[#e5e7eb] pt-3">
                    <DeleteProductButton productId={product.id} />
                  </footer>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
