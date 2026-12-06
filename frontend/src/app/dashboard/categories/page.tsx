import { Suspense } from "react";
import { CategoryForm } from "@/components/dashboard/categoryForm";
import { apiClient } from "@/lib/api";
import { getToken } from "@/lib/auth";
import { Category, Product } from "@/lib/types";
import { Layers3, Package, Tags } from "lucide-react";

export default function Categories() {
    return (
        <Suspense fallback={<CategoriesLoading />}>
            <CategoriesContent />
        </Suspense>
    );
}

async function CategoriesContent() {
    const token = await getToken();
    const [categories, products] = await Promise.all([
        apiClient<Category[]>("/category", { token: token! }),
        apiClient<Product[]>("/products", { token: token! }),
    ]);

    const categoryProductCounts = products.reduce((counts, product) => {
        counts.set(
            product.category_id,
            (counts.get(product.category_id) ?? 0) + 1,
        );
        return counts;
    }, new Map<string, number>());
    const categoriesWithProducts = categories.filter(
        (category) => (categoryProductCounts.get(category.id) ?? 0) > 0,
    ).length;

    return (
        <section className="space-y-5 text-[#f4f4f5]">
            <header className="flex flex-col gap-3 border-b border-[#323236] pb-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-3">
                    <h1 className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">
                        Categorias
                    </h1>
                    <span className="rounded-md bg-[#2e2e32] px-2.5 py-1 font-mono text-xs tabular-nums text-[#d4d4d8]">
                        {categories.length}{" "}
                        {categories.length === 1 ? "cadastrada" : "cadastradas"}
                    </span>
                </div>
                <CategoryForm />
            </header>

            <section
                aria-label="Resumo do cardápio"
                className="flex flex-col gap-4 rounded-md border border-[#323236] bg-[#222225] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
            >
                <div className="flex items-start gap-3">
                    <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-md bg-[#2e2e32] text-[#f4f4f5]">
                        <Layers3 className="size-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                        <h2 className="font-heading text-sm font-semibold text-[#f4f4f5]">
                            Resumo do cardápio
                        </h2>
                        <p className="mt-1 text-sm text-[#a1a1aa]">
                            {categoriesWithProducts} de {categories.length}{" "}
                            {categories.length === 1
                                ? "categoria tem"
                                : "categorias têm"}{" "}
                            produtos vinculados.
                        </p>
                    </div>
                </div>
                <div className="flex gap-3 sm:gap-4">
                    <div className="flex min-w-28 items-center gap-2 rounded-md bg-[#2e2e32] px-3 py-2">
                        <Tags
                            className="size-4 text-[#d4d4d8]"
                            aria-hidden="true"
                        />
                        <div>
                            <p className="font-mono text-sm font-semibold tabular-nums text-[#f4f4f5]">
                                {categories.length}
                            </p>
                            <p className="text-xs text-[#a1a1aa]">categorias</p>
                        </div>
                    </div>
                    <div className="flex min-w-28 items-center gap-2 rounded-md bg-[#2e2e32] px-3 py-2">
                        <Package
                            className="size-4 text-[#d4d4d8]"
                            aria-hidden="true"
                        />
                        <div>
                            <p className="font-mono text-sm font-semibold tabular-nums text-[#f4f4f5]">
                                {products.length}
                            </p>
                            <p className="text-xs text-[#a1a1aa]">produtos</p>
                        </div>
                    </div>
                </div>
            </section>

            {categories.length > 0 ? (
                <div className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 2xl:grid-cols-3">
                    {categories.map((category) => {
                        const productCount =
                            categoryProductCounts.get(category.id) ?? 0;

                        return (
                            <article
                                key={category.id}
                                className="flex h-full flex-col justify-between gap-4 rounded-md border border-[#e5e7eb] bg-white p-4 text-[#18181b]"
                            >
                                <div className="flex flex-col gap-3">
                                    <div className="flex items-center justify-between gap-3">
                                        <div className="flex min-w-0 items-center gap-3">
                                            <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-md bg-[#f3f4f6] text-[#27272a]">
                                                <Tags
                                                    className="size-4"
                                                    aria-hidden="true"
                                                />
                                            </span>
                                            <h2 className="truncate font-heading text-lg font-bold text-[#18181b]">
                                                {category.name}
                                            </h2>
                                        </div>
                                        <span className="shrink-0 rounded bg-[#d4d4d8] px-2 py-1 font-mono text-xs tabular-nums text-[#27272a]">
                                            {productCount}{" "}
                                            {productCount === 1 ? "produto" : "produtos"}
                                        </span>
                                    </div>
                                    <p className="break-all font-mono text-xs leading-5 text-[#52525b]">
                                        {category.id}
                                    </p>
                                </div>
                            </article>
                        );
                    })}
                </div>
            ) : (
                <div className="rounded-md border border-dashed border-[#424247] px-5 py-12 text-center">
                    <p className="font-heading text-lg font-semibold text-[#f4f4f5]">
                        Nenhuma categoria cadastrada
                    </p>
                    <p className="mt-1 text-sm text-[#a1a1aa]">
                        Crie uma categoria para organizar os produtos do cardápio.
                    </p>
                </div>
            )}
        </section>
    );
}

function CategoriesLoading() {
    return (
        <section className="space-y-5 text-[#f4f4f5]" aria-busy="true">
            <header className="flex flex-col gap-3 border-b border-[#323236] pb-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-3">
                    <h1 className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">
                        Categorias
                    </h1>
                    <span className="rounded-md bg-[#2e2e32] px-2.5 py-1 text-xs text-[#a1a1aa]">
                        Carregando...
                    </span>
                </div>
                <div
                    aria-hidden="true"
                    className="h-9 w-40 animate-pulse rounded-md bg-[#dc2626]/60 motion-reduce:animate-none"
                />
            </header>
            <p className="py-8 text-center text-sm text-[#a1a1aa]" role="status">
                Carregando categorias...
            </p>
        </section>
    );
}
