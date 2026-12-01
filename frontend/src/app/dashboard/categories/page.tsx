import { CategoryForm } from "@/components/dashboard/categoryForm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { apiClient } from "@/lib/api";
import { getToken } from "@/lib/auth";
import { Category } from "@/lib/types";
import { Tags } from "lucide-react";

export default async function Categories(){
    const token = await getToken();
    const categories = await apiClient<Category[]>("/category", {
        token:token!
    })

    return(
        <div className="space-y-4 sm:space-y6  ">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl ">Categorias</h1>
                </div>

                <CategoryForm/>
            </div>
            {categories.length !== 0 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {categories.map( category => (
                        <Card key={category.id} className="bg-chart-3 hover:shadow-md">
                            <CardHeader>
                                <CardTitle className="gap-2 flex items-center md:text-lg">
                                    <Tags/>
                                    <span className="text-white font-bold">{category.name}</span>                                    
                                    </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-gray-300">{category.id}</p>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    ); 
}