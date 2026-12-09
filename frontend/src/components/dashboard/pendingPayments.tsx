"use client";

import { apiClient } from "@/lib/api";
import { Order } from "@/lib/types";
import { Button } from "@/components/ui/button";
import {
  AlertCircle,
  Clock3,
  CreditCard,
  ExternalLink,
  LoaderCircle,
  RefreshCcw,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

interface PendingPaymentsProps {
  token: string;
}

interface CheckoutResponse {
  transaction_id: string;
  checkout_url: string;
  amount: number;
}

const priceFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

const dateTimeFormatter = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});

const paymentStatusLabels: Record<string, string> = {
  PENDING: "Aguardando pagamento",
  FAILED: "Pagamento não aprovado",
  CANCELLED: "Pagamento cancelado",
};

export function PendingPayments({ token }: PendingPaymentsProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingCheckoutId, setLoadingCheckoutId] = useState<string | null>(
    null,
  );
  const [checkoutUrls, setCheckoutUrls] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [checkoutError, setCheckoutError] = useState<{
    orderId: string;
    message: string;
  } | null>(null);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const sentOrders = await apiClient<Order[]>("/orders?draft=false", {
        method: "GET",
        token,
      });

      const ordersWithDetails = await Promise.all(
        sentOrders.map((order) =>
          apiClient<Order>(
            `/order/detail?order_id=${encodeURIComponent(order.id)}`,
            { method: "GET", token },
          ),
        ),
      );

      setOrders(
        ordersWithDetails
          .filter(
            (order) =>
              order.paymentStatus !== "PAID" &&
              order.paymentStatus !== "REFUNDED",
          )
          .sort(
            (first, second) =>
              Date.parse(second.createdAt) - Date.parse(first.createdAt),
          ),
      );
    } catch (requestError: unknown) {
      setError(
        requestError instanceof Error && requestError.message
          ? requestError.message
          : "Não foi possível carregar os pagamentos pendentes.",
      );
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void fetchOrders();
  }, [fetchOrders]);

  const totalOpen = useMemo(
    () =>
      orders.reduce(
        (total, order) =>
          total +
          (order.items?.reduce(
            (orderTotal, item) =>
              orderTotal + item.product.price * item.amount,
            0,
          ) ?? 0),
        0,
      ),
    [orders],
  );

  async function handleCreateCheckout(orderId: string) {
    setLoadingCheckoutId(orderId);
    setCheckoutError(null);

    try {
      const checkout = await apiClient<CheckoutResponse>("/order/checkout", {
        method: "POST",
        token,
        body: JSON.stringify({ order_id: orderId }),
      });

      setCheckoutUrls((current) => ({
        ...current,
        [orderId]: checkout.checkout_url,
      }));
    } catch (requestError: unknown) {
      setCheckoutError({
        orderId,
        message:
          requestError instanceof Error && requestError.message
            ? requestError.message
            : "Não foi possível gerar o link de pagamento.",
      });
    } finally {
      setLoadingCheckoutId(null);
    }
  }

  return (
    <section className="min-w-0 space-y-5 text-[#f4f4f5]">
      <header className="flex flex-col gap-3 border-b border-[#323236] pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">
            Pagamentos
          </h1>
          <span className="rounded-md bg-[#2e2e32] px-2.5 py-1 font-mono text-xs tabular-nums text-[#d4d4d8]">
            {loading
              ? "Carregando..."
              : error
                ? "Indisponível"
                : `${orders.length} em aberto`}
          </span>
        </div>
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Atualizar pagamentos"
          title="Atualizar pagamentos"
          onClick={() => void fetchOrders()}
          disabled={loading}
          className="border-[#323236] bg-[#2e2e32] text-[#f4f4f5] hover:bg-[#3b3b40] hover:text-white"
        >
          <RefreshCcw
            className={`size-4 ${loading ? "animate-spin motion-reduce:animate-none" : ""}`}
          />
        </Button>
      </header>

      <section
        aria-label="Resumo dos pagamentos pendentes"
        className="flex flex-col gap-4 rounded-md border border-[#323236] bg-[#222225] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
      >
        <div className="flex items-start gap-3">
          <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-md bg-[#3b3020] text-[#fbbf24]">
            <CreditCard className="size-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="font-heading text-sm font-semibold text-[#f4f4f5]">
              Pedidos sem pagamento confirmado
            </h2>
            <p className="mt-1 text-sm text-[#a1a1aa]">
              O status é atualizado quando a API confirma o pagamento.
            </p>
          </div>
        </div>
        <div className="sm:text-right">
          <p className="text-xs text-[#a1a1aa]">Total em aberto</p>
          <p className="font-mono text-lg font-semibold tabular-nums text-[#fbbf24]">
            {priceFormatter.format(totalOpen / 100)}
          </p>
        </div>
      </section>

      {error ? (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-md border border-red-400/30 bg-red-950/40 p-4 text-sm text-red-100"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>{error}</p>
        </div>
      ) : loading ? (
        <p className="py-8 text-center text-sm text-[#a1a1aa]" role="status">
          Carregando pagamentos...
        </p>
      ) : orders.length === 0 ? (
        <div className="rounded-md border border-dashed border-[#424247] px-5 py-12 text-center">
          <p className="font-heading text-lg font-semibold text-[#f4f4f5]">
            Tudo em dia
          </p>
          <p className="mt-1 text-sm text-[#a1a1aa]">
            Não há pedidos aguardando confirmação de pagamento.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 items-start gap-3 sm:grid-cols-2 sm:gap-4 2xl:grid-cols-3">
          {orders.map((order) => {
            const itemCount =
              order.items?.reduce((count, item) => count + item.amount, 0) ?? 0;
            const total =
              order.items?.reduce(
                (sum, item) => sum + item.product.price * item.amount,
                0,
              ) ?? 0;
            const createdAt = Date.parse(order.createdAt);
            const paymentStatus = order.paymentStatus ?? "PENDING";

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
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded px-2 py-1 text-xs font-semibold ${
                        paymentStatus === "FAILED"
                          ? "bg-[#fee2e2] text-[#b91c1c]"
                          : paymentStatus === "CANCELLED"
                            ? "bg-[#e4e4e7] text-[#3f3f46]"
                            : "bg-[#fef3c7] text-[#92400e]"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`size-1.5 rounded-full ${
                          paymentStatus === "FAILED"
                            ? "bg-[#dc2626]"
                            : paymentStatus === "CANCELLED"
                              ? "bg-[#71717a]"
                              : "bg-[#d97706]"
                        }`}
                      />
                      {paymentStatusLabels[paymentStatus] ??
                        "Pagamento não concluído"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-xs text-[#52525b]">
                    <span className="inline-flex min-w-0 items-center gap-1.5 font-mono tabular-nums">
                      <Clock3 className="size-3.5 shrink-0" aria-hidden="true" />
                      {Number.isNaN(createdAt)
                        ? "Horário indisponível"
                        : dateTimeFormatter.format(createdAt)}
                      <span aria-hidden="true">|</span>
                      {itemCount} {itemCount === 1 ? "item" : "itens"}
                    </span>
                    <span className="shrink-0 font-mono font-semibold tabular-nums text-[#18181b]">
                      {priceFormatter.format(total / 100)}
                    </span>
                  </div>
                </header>

                {order.items?.length ? (
                  <ul className="divide-y divide-[#e5e7eb]">
                    {order.items.slice(0, 3).map((item) => (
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
                    {order.items.length > 3 && (
                      <li className="px-4 py-2 text-xs text-[#52525b]">
                        + {order.items.length - 3}{" "}
                        {order.items.length - 3 === 1 ? "item" : "itens"}
                      </li>
                    )}
                  </ul>
                ) : (
                  <p className="px-4 py-4 text-sm text-[#71717a]">
                    Nenhum item neste pedido.
                  </p>
                )}

                <footer className="mt-auto flex flex-col gap-3 border-t border-[#e5e7eb] bg-[#f3f4f6] px-4 py-3">
                  {checkoutError?.orderId === order.id && (
                    <p
                      role="alert"
                      className="flex items-start gap-2 text-xs text-red-800"
                    >
                      <AlertCircle
                        className="mt-0.5 size-3.5 shrink-0"
                        aria-hidden="true"
                      />
                      {checkoutError.message}
                    </p>
                  )}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="min-w-0 text-xs text-[#52525b]">
                      {order.items?.length
                        ? "Aguardando confirmação"
                        : "Adicione itens para cobrar"}
                    </span>
                    <div className="flex items-center gap-3">
                      {checkoutUrls[order.id] && (
                        <a
                          href={checkoutUrls[order.id]}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-9 items-center gap-1.5 rounded-md px-2 text-sm font-semibold text-[#1d4ed8] hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d4ed8]"
                        >
                          Abrir checkout
                          <ExternalLink
                            className="size-3.5"
                            aria-hidden="true"
                          />
                        </a>
                      )}
                      <Button
                        type="button"
                        onClick={() => void handleCreateCheckout(order.id)}
                        disabled={
                          !order.items?.length ||
                          loadingCheckoutId !== null
                        }
                        className="gap-2 bg-[#dc2626] text-white hover:bg-[#b91c1c]"
                      >
                        {loadingCheckoutId === order.id ? (
                          <>
                            <LoaderCircle
                              className="size-4 animate-spin motion-reduce:animate-none"
                              aria-hidden="true"
                            />
                            Gerando...
                          </>
                        ) : (
                          "Gerar link"
                        )}
                      </Button>
                    </div>
                  </div>
                </footer>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
