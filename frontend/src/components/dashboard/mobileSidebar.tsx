"use client"
import { cn } from "cn";
import { LogOut, Menu, Package, ShoppingCart, Tags } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "../ui/button";
import { LogoutAction } from "@/actions/auth";
import { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "../ui/sheet";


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

export function MobileSidebar(){
    const pathName = usePathname();
    const [open, setOpen] = useState(false);


 return(
    <div className="lg:hidden">
        <header className="sticky top-0 z-50 border-b bg-chart-5">
            <div className="flex h-16 items-center justify-between px-4 z-99 ">
                <Sheet open={open} onOpenChange={setOpen}>
                    <SheetTrigger>
                            <Menu className="h-6 w-6"/>
                    </SheetTrigger>

                    <SheetContent side="left" className="w-72 border-chart-5">
                        <SheetHeader className="border-b p-6">
                            <SheetTitle className="text-x font bold">Menu</SheetTitle>
                        </SheetHeader>
                            <nav className="flex flex-col p-4 space-y-4">
                                {menuItems.map(menu => {
                                    const Icon = menu.icon;
                                    const isActive = pathName === menu.href

                                    return(
                                        <Link 
                                        href={menu.href} 
                                        key={menu.title}
                                        className={cn("flex items-center gap-3 bg-chart-4 px-3 py-2 text-sm border-2 rounded ",
                                            isActive ? "bg-chart-1" : "hover:opacity-80 duration-500 text-white",
                                        )}>
                                            <Icon className="w-5 h-5"/>
                                            {menu.title}
                                        </Link>
                                    )
                                })}
                            </nav>
                            <div className="absolute bottom-0 w-full border-t">
                                <form action={LogoutAction}>
                                    <Button type="submit" variant={"ghost"} className="w-full flex justify-start h-16 text-1xl pl-4">
                                        <LogOut/>
                                        Sair
                                    </Button>
                                </form>
                            </div>                                                    
                    </SheetContent>
                </Sheet>

                <h1 className="text-lg font-bold ">Pizzaria</h1>
                <div className="w-10"></div>
            </div>
        </header>
    </div>
 )
}