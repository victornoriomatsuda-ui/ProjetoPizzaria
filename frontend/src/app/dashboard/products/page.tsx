import { DeleteProductButton } from "@/components/dashboard/deleteProducButton";
import { ProductForm } from "@/components/dashboard/productForm";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { apiClient } from "@/lib/api";
import { getToken } from "@/lib/auth";
import { Category, Product } from "@/lib/types";

const priceFormatter = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL"
})


export default async function Products() {
    const token = await getToken();
    const [products, categories] = await Promise.all([
        apiClient<Product[]>("/products", { token: token! }),
        apiClient<Category[]>("/category", { token: token! })
    ]);
    const categoryNames = new Map(categories.map((category) => [category.id, category.name]));

    return(
        <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl">Produtos</h1>
                </div>

                <ProductForm categories={categories} />
            </div>

            {products.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {products.map((product) => (
                        <Card key={product.id} className="bg-chart-3 hover:shadow-md">
                            <img
                                src={product.banner}
                                alt={product.name}
                                className="h-48 w-full object-cover"
                            />
                            <CardHeader>
                                <CardTitle className="flex items-center justify-between gap-2 md:text-lg">
                                    <span className="text-white font-bold">{product.name}</span>
                                    <span className="text-white font-bold">
                                        {priceFormatter.format(product.price / 100)}
                                    </span>
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2">
                            <div className="flex justify-between">
                                <div>
                                <p className="text-gray-300">{product.description}</p>
                                <p className="text-gray-300">
                                    Categoria: {categoryNames.get(product.category_id) ?? "Não encontrada"}
                                </p>                                     
                                </div>
                                <div className="pt-2">
                                    <DeleteProductButton productId={product.id}/>
                                </div>                               
                            </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}

            {products.length === 0 && (
                <p className="text-gray-300">Nenhum produto cadastrado.</p>
            )}
        </div>
    );
}