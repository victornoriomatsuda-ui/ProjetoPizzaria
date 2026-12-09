"use client";
import { cn } from "cn";
import {
  CreditCard,
  LogOut,
  Package,
  Pizza,
  Menu,
  ShoppingCart,
  Tags,
  Wifi,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "../ui/button";
import { LogoutAction } from "@/actions/auth";
import { useState } from "react";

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

interface MobileSidebarProps {
  userName: string;
}

export function MobileSidebar({ userName }: MobileSidebarProps) {
  const pathName = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <div className="lg:hidden">
      <header className="sticky top-0 z-50 border-b border-[#323236] bg-[#222225] px-4 py-3">
        <div className="flex items-center justify-between gap-3">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            aria-expanded={open}
            aria-controls="mobile-dashboard-drawer"
            onClick={() => setOpen((current) => !current)}
            className="size-8 rounded-md p-1 text-[#f4f4f5] hover:bg-[#2e2e32] hover:text-white"
          >
            <Menu className="size-[22px]" aria-hidden="true" />
          </Button>

          <div className="flex items-center gap-2">
            <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-md bg-[#dc2626] text-white">
              <Pizza className="size-4" aria-hidden="true" />
            </span>
            <span className="font-heading text-lg font-bold text-[#f4f4f5]">
              Pizzaria
            </span>
          </div>

          <Wifi
            className="size-[18px] text-[#4ade80]"
            aria-label="Online"
            role="img"
          />
        </div>
      </header>

      {open && (
        <nav
          id="mobile-dashboard-drawer"
          aria-label="Menu principal"
          className="flex flex-col gap-2 border-b border-[#323236] bg-[#222225] px-4 py-3"
        >
          <div className="flex items-center justify-between border-b border-[#323236] pb-2">
            <span className="text-xs font-medium text-[#a1a1aa]">
              Operador: {userName}
            </span>
            <form action={LogoutAction}>
              <Button
                type="submit"
                variant="ghost"
                size="sm"
                className="h-7 gap-1 px-1 text-xs text-[#a1a1aa] hover:bg-[#2e2e32] hover:text-[#f4f4f5]"
              >
                <LogOut className="size-[15px]" aria-hidden="true" />
                Sair
              </Button>
            </form>
          </div>

          <div className="grid grid-cols-4 gap-1">
            {menuItems.map((menu) => {
              const Icon = menu.icon;
              const isActive = pathName === menu.href;

              return (
                <Link
                  href={menu.href}
                  key={menu.title}
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "flex min-w-0 flex-col items-center justify-center gap-1 rounded-md px-1 py-2 text-center text-xs font-semibold transition-colors duration-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white",
                    isActive
                      ? "bg-[#dc2626] text-white"
                      : "bg-[#2e2e32] text-[#e4e4e7] hover:bg-[#3b3b40] hover:text-white",
                  )}
                >
                  <Icon className="size-4" aria-hidden="true" />
                  <span className="truncate">{menu.title}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}
