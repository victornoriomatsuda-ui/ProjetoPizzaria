"use client";

import { useEffect, useState } from "react";
import { apiClient } from "@/lib/api";
import { Order } from "@/lib/types";
import { Button } from "../ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import {
  AlertCircle,
  CheckCircle2,
  CookingPot,
  LoaderCircle,
  X,
} from "lucide-react";

interface OrderModalProps {
  orderId: string | null;
  onClose: () => Promise<void>;
  token: string;
}

const priceFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export function OrderModal({ onClose, orderId, token }: OrderModalProps) {
  const [loading, setLoading] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const [error, setError] = useState("");
  const [order, setOrder] = useState<Order | null>(null);

  useEffect(() => {
    let cancelled = false;

    if (!orderId) {
      setOrder(null);
      return () => {
        cancelled = true;
      };
    }

    setOrder(null);
    setError("");
    setLoading(true);

    apiClient<Order>(`/order/detail?order_id=${orderId}`, {
      method: "GET",
      token,
    })
      .then((response) => {
        if (!cancelled) setOrder(response);
      })
      .catch((requestError: unknown) => {
        if (!cancelled) {
          setError(
            requestError instanceof Error && requestError.message
              ? requestError.message
              : "Não foi possível carregar o pedido.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [orderId, token]);

  const total =
    order?.items?.reduce(
      (sum, item) => sum + item.product.price * item.amount,
      0,
    ) ?? 0;

  async function handleFinishOrder() {
    if (!orderId) return;

    setError("");
    setFinishing(true);

    try {
      await apiClient<Order>("/order/finish", {
        method: "PUT",
        token,
        body: JSON.stringify({ order_id: orderId }),
      });
      await onClose();
    } catch (requestError: unknown) {
      setError(
        requestError instanceof Error && requestError.message
          ? requestError.message
          : "Não foi possível finalizar o pedido.",
      );
    } finally {
      setFinishing(false);
    }
  }

  return (
    <Dialog
      open={orderId !== null}
      onOpenChange={(open) => {
        if (!open) void onClose();
      }}
    >
      <DialogContent
        className="max-h-[90vh] gap-0 overflow-y-auto rounded-md border border-[#e5e7eb] bg-white p-0 text-[#18181b] sm:max-w-md"
        showCloseButton={false}
      >
        <DialogHeader className="gap-4 border-b border-[#e5e7eb] px-5 pb-4 pt-5 sm:px-6 sm:pt-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-col gap-1">
              <DialogTitle className="font-heading text-2xl font-bold tracking-tight text-[#18181b]">
                Detalhes do pedido
              </DialogTitle>
              <DialogDescription className="text-sm text-[#52525b]">
                Informações e itens do pedido selecionado.
              </DialogDescription>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Fechar detalhes"
              onClick={() => void onClose()}
              disabled={finishing}
              className="shrink-0 text-[#52525b] hover:bg-[#f3f4f6] hover:text-[#18181b]"
            >
              <X className="size-5" />
            </Button>
          </div>

          {order && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <h2 className="font-heading text-lg font-bold text-[#18181b]">
                {order.table === null
                  ? `Endereço: ${order.address}`
                  : `Mesa ${order.table}`}
              </h2>
              <span
                role="status"
                className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-semibold ${
                  order.status
                    ? "bg-[#dcfce7] text-[#166534]"
                    : "bg-[#dc2626] text-white"
                }`}
              >
                <CookingPot className="size-3.5" aria-hidden="true" />
                {order.status ? "Finalizado" : "Em produção"}
              </span>
            </div>
          )}
        </DialogHeader>

        <div className="flex flex-col gap-4 px-5 py-5 sm:px-6">
          {loading && (
            <p
              className="py-4 text-center text-sm text-[#52525b]"
              role="status"
            >
              Carregando pedido...
            </p>
          )}

          {error && (
            <p
              className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800"
              role="alert"
            >
              <AlertCircle
                className="mt-0.5 size-4 shrink-0"
                aria-hidden="true"
              />
              {error}
            </p>
          )}

          {order && (
            <>
              <section className="flex flex-col gap-3">
                <h3 className="font-heading text-sm font-semibold text-[#18181b]">
                  Itens
                </h3>
                {order.items?.length ? (
                  <ul className="divide-y divide-[#e5e7eb] border-y border-[#e5e7eb]">
                    {order.items.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-start justify-between gap-4 py-3"
                      >
                        <div className="flex min-w-0 flex-col gap-1">
                          <p className="text-sm font-medium text-[#18181b]">
                            {item.product.name}
                          </p>
                          <p className="font-mono text-xs tabular-nums text-[#52525b]">
                            {item.amount} ×{" "}
                            {priceFormatter.format(item.product.price / 100)}
                          </p>
                        </div>
                        <p className="shrink-0 font-mono text-sm font-semibold tabular-nums text-[#18181b]">
                          {priceFormatter.format(
                            (item.product.price * item.amount) / 100,
                          )}
                        </p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="py-3 text-sm text-[#52525b]">
                    Nenhum item neste pedido.
                  </p>
                )}
              </section>

              <section
                aria-label="Resumo do pedido"
                className="flex flex-col gap-2 pt-1"
              >
                <div className="flex items-center justify-between gap-4">
                  <span className="text-sm text-[#52525b]">
                    Subtotal dos itens
                  </span>
                  <span className="font-mono text-sm tabular-nums text-[#52525b]">
                    {priceFormatter.format(total / 100)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4 border-t border-[#e5e7eb] pt-3">
                  <span className="font-heading text-base font-bold text-[#18181b]">
                    Total do pedido
                  </span>
                  <span className="font-mono text-lg font-bold tabular-nums text-[#18181b]">
                    {priceFormatter.format(total / 100)}
                  </span>
                </div>
              </section>
            </>
          )}
        </div>

        <DialogFooter className="mx-0 mb-0 flex-row justify-end rounded-b-md border-[#e5e7eb] bg-[#f3f4f6] px-5 py-4 sm:px-6">
          <Button
            type="button"
            variant="outline"
            onClick={() => void onClose()}
            disabled={finishing}
            className="border-[#e5e7eb] bg-white text-[#dc2626] hover:bg-[#f3f4f6] hover:text-[#b91c1c]"
          >
            Fechar
          </Button>
          <Button
            type="button"
            onClick={handleFinishOrder}
            disabled={!order || order.status || loading || finishing}
            className="gap-2 bg-[#1e3326] text-[#4ade80] hover:bg-[#294331]"
          >
            {finishing ? (
              <>
                <LoaderCircle
                  className="size-4 animate-spin motion-reduce:animate-none"
                  aria-hidden="true"
                />
                Finalizando...
              </>
            ) : (
              <>
                <CheckCircle2 className="size-4" aria-hidden="true" />
                Finalizar pedido
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
