import { randomUUID } from "node:crypto";
import { Preference } from "mercadopago";
import { createMercadoPagoClient } from "../../config/mercadoPago";
import { prisma } from "../../prisma";
import { expireStalePaymentTransactions } from "./ExpireStalePaymentTransactionsService";

interface CreateCheckoutServiceProps {
    order_ids: string[];
}

export class CreateCheckoutService {
    async execute({ order_ids }: CreateCheckoutServiceProps) {
        const uniqueOrderIds = [...new Set(order_ids)];
        if (uniqueOrderIds.length === 0 || uniqueOrderIds.length !== order_ids.length) {
            throw new Error("Os pedidos informados são inválidos");
        }

        const orders = await prisma.order.findMany({
            where: { id: { in: uniqueOrderIds } },
            include: {
                items: {
                    include: {
                        product: {
                            select: {
                                id: true,
                                name: true,
                                price: true,
                            },
                        },
                    },
                },
            },
        });

        if (orders.length !== uniqueOrderIds.length) {
            throw new Error("Um ou mais pedidos não foram encontrados");
        }
        const firstOrder = orders[0];
        if (!firstOrder) {
            throw new Error("Nenhum pedido informado");
        }
        if (orders.some((order) => order.table !== firstOrder.table)) {
            throw new Error("Só é possível agrupar pedidos da mesma mesa");
        }
        if (orders.some((order) => order.draft)) {
            throw new Error("Envie todos os pedidos antes de iniciar o pagamento");
        }
        if (orders.some((order) => order.paymentStatus === "PAID")) {
            throw new Error("Um ou mais pedidos já foram pagos");
        }
        if (orders.every((order) => order.items.length === 0)) {
            throw new Error("Não é possível pagar um pedido sem itens");
        }

        const totalCents = orders.reduce(
            (ordersTotal, order) =>
                order.items.reduce((total, item) => {
                    const lineTotal = item.product.price * item.amount;
                    if (
                        item.product.price <= 0 ||
                        item.amount <= 0 ||
                        !Number.isSafeInteger(lineTotal) ||
                        !Number.isSafeInteger(total + lineTotal)
                    ) {
                        throw new Error("O valor do pedido é inválido");
                    }
                    return total + lineTotal;
                }, ordersTotal),
            0,
        );

        if (!Number.isSafeInteger(totalCents) || totalCents <= 0) {
            throw new Error("O valor do pedido é inválido");
        }

        await expireStalePaymentTransactions(uniqueOrderIds);

        const activeTransactions = await prisma.paymentTransaction.findMany({
            where: {
                status: { in: ["pending", "failed", "cancelled"] },
                OR: [
                    { orderId: { in: uniqueOrderIds } },
                    { orders: { some: { id: { in: uniqueOrderIds } } } },
                ],
            },
            include: { orders: { select: { id: true } } },
            orderBy: { createdAt: "desc" },
        });
        const requestedOrderIds = [...uniqueOrderIds].sort();
        const pending = activeTransactions.find((transaction) => {
            const transactionOrderIds = transaction.orders.length
                ? transaction.orders.map((order) => order.id)
                : [transaction.orderId];
            const sortedTransactionOrderIds = [...transactionOrderIds].sort();

            return (
                sortedTransactionOrderIds.length === requestedOrderIds.length &&
                sortedTransactionOrderIds.every(
                    (id, index) => id === requestedOrderIds[index],
                )
            );
        });

        if (activeTransactions.length > 0 && !pending) {
            throw new Error(
                "Já existe um link de pagamento ativo para um ou mais pedidos desta mesa",
            );
        }

        const amount = totalCents / 100;
        if (pending && Math.round(Number(pending.amount) * 100) !== totalCents) {
            throw new Error("Já existe uma cobrança pendente para estes pedidos");
        }

        if (pending?.checkoutUrl) {
            await prisma.order.updateMany({
                where: { id: { in: uniqueOrderIds } },
                data: { paymentStatus: "PENDING", paymentMethod: null },
            });

            return {
                transactionId: pending.id,
                checkoutUrl: pending.checkoutUrl,
                amount,
                reused: true,
            };
        }

        const apiUrl = new URL(process.env.API_PUBLIC_URL!);
        const hostname = apiUrl.hostname.toLowerCase();
        const isMercadoPagoHost =
            hostname === "mercadopago.com" ||
            hostname.endsWith(".mercadopago.com");
        if (
            apiUrl.protocol !== "https:" ||
            ["localhost", "127.0.0.1", "::1"].includes(hostname) ||
            isMercadoPagoHost
        ) {
            throw new Error(
                "API_PUBLIC_URL deve ser a URL HTTPS pública desta API",
            );
        }
        const notificationUrl = new URL(
            "/webhooks/mercadopago",
            apiUrl,
        ).toString();
        const client = createMercadoPagoClient();
        const transaction = pending
            ? await prisma.$transaction(async (database) => {
                  const updated = await database.paymentTransaction.update({
                      where: { id: pending.id },
                      data: { status: "pending" },
                  });
                  await database.order.updateMany({
                      where: { id: { in: uniqueOrderIds } },
                      data: { paymentStatus: "PENDING", paymentMethod: null },
                  });
                  return updated;
              })
            : await prisma.$transaction(async (database) => {
                  const created = await database.paymentTransaction.create({
                      data: {
                          orderId: firstOrder.id,
                          orders: {
                              connect: uniqueOrderIds.map((id) => ({ id })),
                          },
                          idempotencyKey: randomUUID(),
                          method: "CHECKOUT",
                          amount,
                      },
                  });
                  await database.order.updateMany({
                      where: { id: { in: uniqueOrderIds } },
                      data: { paymentStatus: "PENDING", paymentMethod: null },
                  });
                  return created;
              });

        let preference;
        try {
            preference = await new Preference(client).create({
                body: {
                    items: orders.flatMap((order) =>
                        order.items.map((item) => ({
                            id: item.product.id,
                            title: item.product.name,
                            quantity: item.amount,
                            unit_price: item.product.price / 100,
                            currency_id: "BRL",
                        })),
                    ),
                    external_reference: transaction.id,
                    notification_url: notificationUrl,
                    expires: true,
                    expiration_date_from: transaction.createdAt.toISOString(),
                    expiration_date_to: new Date(
                        transaction.createdAt.getTime() + 30 * 60 * 1000,
                    ).toISOString(),
                },
                requestOptions: {
                    idempotencyKey: transaction.idempotencyKey,
                },
            });
        } catch (error) {
            await prisma.$transaction(async (database) => {
                await database.paymentTransaction.update({
                    where: { id: transaction.id },
                    data: { status: "failed" },
                });
                await database.order.updateMany({
                    where: { id: { in: uniqueOrderIds } },
                    data: { paymentStatus: "FAILED" },
                });
            });
            throw error;
        }

        const checkoutUrl =
            preference.init_point ?? preference.sandbox_init_point;
        if (!preference.id || !checkoutUrl) {
            await prisma.$transaction(async (database) => {
                await database.paymentTransaction.update({
                    where: { id: transaction.id },
                    data: { status: "failed" },
                });
                await database.order.updateMany({
                    where: { id: { in: uniqueOrderIds } },
                    data: { paymentStatus: "FAILED" },
                });
            });
            throw new Error(
                "O Mercado Pago não retornou um link de pagamento válido",
            );
        }

        await prisma.paymentTransaction.update({
            where: { id: transaction.id },
            data: {
                providerPreferenceId: preference.id,
                checkoutUrl,
            },
        });

        return {
            transactionId: transaction.id,
            checkoutUrl,
            amount,
            reused: false,
        };
    }
}
