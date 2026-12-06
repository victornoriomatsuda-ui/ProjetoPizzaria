"use client";

import { Button } from "@/components/ui/button";
import { apiClient } from "@/lib/api";
import { Order } from "@/lib/types";
import { AlertCircle, Clock3, EyeIcon, RefreshCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { OrderModal } from "./orderModal";

const priceFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

const timeFormatter = new Intl.DateTimeFormat("pt-BR", {
  hour: "2-digit",
  minute: "2-digit",
});

interface OrderProps {
  token: string;
}

export function Orders({ token }: OrderProps) {
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<string | null>(null);
  const [error, setError] = useState("");

  const fetchOrders = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await apiClient<Order[]>("/orders?draft=false", {
        method: "GET",
        token,
      });

      setOrders(response.filter((order) => !order.status));
    } catch (requestError: unknown) {
      setError(
        requestError instanceof Error && requestError.message
          ? requestError.message
          : "Não foi possível carregar os pedidos.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchOrders();
  }, []);

  const calculateTotal = (order: Order) =>
    order.items?.reduce(
      (total, item) => total + item.product.price * item.amount,
      0,
    ) ?? 0;

  return (
    <section className="min-w-0 space-y-4 text-[#f4f4f5] sm:space-y-6">
      <header className="flex flex-col gap-3 border-b border-[#323236] pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">
            Pedidos
          </h1>
          <span className="rounded-md bg-[#2e2e32] px-2.5 py-1 font-mono text-xs tabular-nums text-[#d4d4d8]">
            {loading
              ? "Carregando..."
              : error
                ? "Indisponível"
                : `${orders.length} em produção`}
          </span>
        </div>
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Atualizar pedidos"
          title="Atualizar pedidos"
          onClick={() => void fetchOrders()}
          disabled={loading}
          className="border-[#323236] bg-[#2e2e32] text-[#f4f4f5] hover:bg-[#3b3b40] hover:text-white"
        >
          <RefreshCcw
            className={`size-4 ${loading ? "animate-spin motion-reduce:animate-none" : ""}`}
          />
        </Button>
      </header>

      {error ? (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-md border border-red-400/30 bg-red-950/40 p-4 text-sm text-red-100"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <p>{error}</p>
        </div>
      ) : loading ? (
        <p className="py-8 text-center text-sm text-[#a1a1aa]" role="status">
          Carregando pedidos...
        </p>
      ) : orders.length === 0 ? (
        <div className="rounded-md border border-dashed border-[#424247] px-5 py-12 text-center">
          <p className="font-heading text-lg font-semibold text-[#f4f4f5]">
            Nenhum pedido em produção
          </p>
          <p className="mt-1 text-sm text-[#a1a1aa]">
            Os novos pedidos aparecerão aqui.
          </p>
        </div>
      ) : (
        <div
          className="grid grid-cols-1 items-start gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 2xl:grid-cols-4"
          aria-busy={loading}
        >
          {orders.map((order) => {
            const itemCount =
              order.items?.reduce((count, item) => count + item.amount, 0) ?? 0;
            const visibleItems = order.items?.slice(0, 3) ?? [];
            const hiddenItems = Math.max(
              (order.items?.length ?? 0) - visibleItems.length,
              0,
            );
            const createdAt = Date.parse(order.createdAt);

            return (
              <article
                key={order.id}
                className="flex min-w-0 flex-col overflow-hidden rounded-md border border-[#e5e7eb] bg-white text-[#18181b]"
              >
                <header className="flex flex-col gap-3 border-b border-[#e5e7eb] p-4">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="font-heading text-xl font-bold tracking-tight">
                      Mesa {order.table}
                    </h2>
                    <span
                      role="status"
                      className="inline-flex shrink-0 items-center gap-1.5 rounded px-2 py-1 text-xs font-semibold text-[#b91c1c] bg-[#fee2e2]"
                    >
                      <span
                        aria-hidden="true"
                        className="size-1.5 rounded-full bg-[#dc2626]"
                      />
                      Em produção
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-xs text-[#52525b]">
                    <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                      <Clock3 className="size-3.5" aria-hidden="true" />
                      {Number.isNaN(createdAt)
                        ? "Horário indisponível"
                        : timeFormatter.format(createdAt)}
                      <span aria-hidden="true">|</span>
                      {itemCount} {itemCount === 1 ? "item" : "itens"}
                    </span>
                    <span className="shrink-0 font-mono font-semibold tabular-nums text-[#18181b]">
                      {priceFormatter.format(calculateTotal(order) / 100)}
                    </span>
                  </div>
                </header>

                {visibleItems.length > 0 ? (
                  <ul className="divide-y divide-[#e5e7eb]">
                    {visibleItems.map((item) => (
                      <li
                        key={item.id}
                        className="flex min-w-0 items-start gap-3 px-4 py-3"
                      >
                        <span className="shrink-0 font-mono text-sm font-semibold tabular-nums text-[#52525b]">
                          {item.amount}x
                        </span>
                        <span className="min-w-0 text-sm leading-5 text-[#27272a]">
                          {item.product.name}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="px-4 py-4 text-sm text-[#71717a]">
                    Nenhum item neste pedido.
                  </p>
                )}

                <footer className="mt-auto flex items-center justify-between gap-3 border-t border-[#e5e7eb] bg-[#f3f4f6] px-4 py-3">
                  <span className="min-w-0 truncate text-xs text-[#52525b]">
                    {hiddenItems > 0
                      ? `+ ${hiddenItems} ${hiddenItems === 1 ? "item" : "itens"}`
                      : "Aguardando preparo"}
                  </span>
                  <Button
                    type="button"
                    variant="link"
                    onClick={() => setSelectedOrder(order.id)}
                    className="h-auto shrink-0 gap-1 px-0 py-1 text-sm font-semibold text-[#1d4ed8]"
                  >
                    <EyeIcon className="size-4" />
                    Detalhes
                  </Button>
                </footer>
              </article>
            );
          })}
        </div>
      )}

      <OrderModal
        orderId={selectedOrder}
        onClose={async () => {
          setSelectedOrder(null);
          await fetchOrders();
        }}
        token={token}
      />
    </section>
  );
}
