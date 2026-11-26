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
import { Badge } from "../ui/badge";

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
                        requestError instanceof Error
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

    const total = order?.items?.reduce(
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
                requestError instanceof Error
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
                className="max-h-[90vh] overflow-y-auto bg-chart-5 p-6 text-white sm:max-w-lg"
                showCloseButton={false}
            >
                <DialogHeader>
                    <DialogTitle className="text-2xl font-bold">
                        Detalhes do pedido
                    </DialogTitle>
                    <DialogDescription className="text-white/70">
                        Informações e itens do pedido selecionado.
                    </DialogDescription>
                </DialogHeader>

                {loading && <p>Carregando pedido...</p>}

                {error && (
                    <p className="text-sm text-red-300" role="alert">
                        {error}
                    </p>
                )}

                {order && (
                    <div className="space-y-5">
                        <div className="flex flex-wrap flex-col gap-3">
                            <p className="text-lg font-semibold">Mesa {order.table}</p>
                            <p><Badge className="bg-amber-400 text-black">
                                Status:{" "}
                                <span className="font-semibold">
                                    {order.status ? "Finalizado" : "Em produção"}
                                </span>
                            </Badge></p>
                        </div>

                        <section className="space-y-3">
                            <h3 className="font-semibold pt-4">Items</h3>
                            {order.items?.length ? (
                                <ul className="divide-y divide-white/20">
                                    {order.items.map((item) => (
                                        <li
                                            key={item.id}
                                            className="flex justify-between gap-4 py-3"
                                        >
                                            <div>
                                                <p className="font-medium">
                                                    {item.product.name}
                                                </p>
                                                <p className="text-sm text-white/70">
                                                    {item.amount} ×{" "}
                                                    {priceFormatter.format(
                                                        item.product.price / 100,
                                                    )}
                                                </p>
                                            </div>
                                            <p className="shrink-0 font-medium">
                                                {priceFormatter.format(
                                                    (item.product.price * item.amount) / 100,
                                                )}
                                            </p>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="text-white/70">Nenhum item no pedido.</p>
                            )}
                        </section>

                        <div className="space-y-1 border-t border-white/20 pt-3 text-right">
                            <p>
                                Subtotal dos itens:{" "}
                                <span className="font-semibold">
                                    {priceFormatter.format(total / 100)}
                                </span>
                            </p>
                            <p className="text-lg font-bold">
                                Total do pedido: {priceFormatter.format(total / 100)}
                            </p>
                        </div>
                    </div>
                )}

                <DialogFooter className="border-white/20">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => void onClose()}
                        disabled={finishing}
                        className="text-destructive"
                    >
                        Fechar
                    </Button>
                    <Button
                        type="button"
                        onClick={handleFinishOrder}
                        disabled={!order || order.status || loading || finishing}
                    >
                        {finishing ? "Finalizando..." : "Finalizar pedido"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
