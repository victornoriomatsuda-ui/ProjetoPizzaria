"use client";

import { LogoutAction } from "@/actions/auth";
import { cn } from "cn";
import {
  CreditCard,
  LogOut,
  Package,
  Pizza,
  ShoppingCart,
  Tags,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "../ui/button";

interface SidebarProps {
  userName: string;
}

const menuItems = [
  {
    title: "Pedidos",
    href: "/dashboard",
    icon: ShoppingCart,
  },
  {
    title: "Pagamentos",
    href: "/dashboard/payments",
    icon: CreditCard,
  },
  {
    title: "Produtos",
    href: "/dashboard/products",
    icon: Package,
  },
  {
    title: "Categorias",
    href: "/dashboard/categories",
    icon: Tags,
  },
];

export function Sidebar({ userName }: SidebarProps) {
  const pathName = usePathname();

  return (
    <aside className="hidden h-screen w-72 shrink-0 flex-col justify-between border-r border-[#323236] bg-[#222225] p-4 text-[#f4f4f5] lg:flex">
      <div className="flex flex-col gap-4">
        <header className="flex items-center justify-between gap-2 border-b border-[#323236] pb-4">
          <div className="flex min-w-0 items-center gap-2">
            <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-md bg-[#dc2626] text-white">
              <Pizza className="size-4" aria-hidden="true" />
            </span>
            <div className="flex min-w-0 flex-col">
              <span className="font-heading text-sm font-bold leading-tight">
                Pizzaria
              </span>
              <span className="truncate text-xs text-[#a1a1aa]">
                {userName}
              </span>
            </div>
          </div>

          <form action={LogoutAction}>
            <Button
              type="submit"
              variant="ghost"
              size="sm"
              className="h-8 gap-1 px-2 text-[#a1a1aa] hover:bg-[#2e2e32] hover:text-[#f4f4f5]"
            >
              <LogOut className="size-4" aria-hidden="true" />
              Sair
            </Button>
          </form>
        </header>

        <nav
          aria-label="Navegação principal"
          className="grid grid-cols-2 gap-2"
        >
          {menuItems.map((menu) => {
            const Icon = menu.icon;
            const isActive = pathName === menu.href;

            return (
              <Link
                href={menu.href}
                key={menu.title}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex min-w-0 flex-col items-center justify-center gap-1 rounded-md px-1 py-2 text-center text-xs font-medium transition-colors duration-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white",
                  isActive
                    ? "bg-[#dc2626] text-white"
                    : "bg-[#2e2e32] text-[#e4e4e7] hover:bg-[#3b3b40] hover:text-white",
                )}
              >
                <Icon className="size-4" aria-hidden="true" />
                <span>{menu.title}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
