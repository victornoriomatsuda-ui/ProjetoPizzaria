"use client"
import { cn } from "cn";
import { LogOut, Package, ShoppingCart, Tags } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "../ui/button";
import { LogoutAction } from "@/actions/auth";

interface SidebarProps{
    userName:string;
}

const menuItems = [
    {
    title:"Pedidos",
    href:"/dashboard",
    icon: ShoppingCart
},
    {
    title:"Produtos",
    href:"/dashboard/products",
    icon: Package
},
    {
    title:"Categorias",
    href:"/dashboard/categories",
    icon: Tags
},
]
export function Sidebar( {userName} : SidebarProps){
    const pathName = usePathname();

    return(
        <aside className="hidden lg:flex flex-col h-screen w-64 bg-chart-5">
            <div className="border-b p-6">
                <h2 className="text-xl">Pizzaria</h2>
                <p>{userName}</p>
            </div>

            <nav className="flex-1 p-4 space-y-4">
                {menuItems.map(menu => {
                    const Icon = menu.icon;
                    const isActive = pathName === menu.href

                    return(
                        <Link 
                        href={menu.href} 
                        key={menu.title}
                        className={cn("flex items-center gap-3 bg-chart-4 px-3 py-2 text-sm border-2 rounded ",
                            isActive ? "bg-chart-1" : "hover:opacity-80 duration-500"
                        )}>
                            <Icon className="w-5 h-5"/>
                            {menu.title}
                        </Link>
                    )
                })}
            </nav>

            <div className="border-t p-4">
                <form action={LogoutAction}>
                    <Button type="submit" className="w-full flex justify-start h-16 text-1xl pl-4">
                        <LogOut/>
                        Sair
                    </Button>
                </form>
            </div>
        </aside>
    )
}