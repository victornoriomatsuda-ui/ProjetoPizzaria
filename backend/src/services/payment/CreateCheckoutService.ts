import { randomUUID } from "node:crypto";
import { Preference } from "mercadopago";
import { createMercadoPagoClient } from "../../config/mercadoPago";
import { prisma } from "../../prisma";
import { expireStalePaymentTransactions } from "./ExpireStalePaymentTransactionsService";

interface CreateCheckoutServiceProps {
    order_id: string;
}

export class CreateCheckoutService {
    async execute({ order_id }: CreateCheckoutServiceProps) {
        const order = await prisma.order.findUnique({
            where: { id: order_id },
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

        if (!order) {
            throw new Error("Pedido não encontrado");
        }
        if (order.draft) {
            throw new Error("Envie o pedido antes de iniciar o pagamento");
        }
        if (order.paymentStatus === "PAID") {
            throw new Error("Este pedido já foi pago");
        }
        if (order.items.length === 0) {
            throw new Error("Não é possível pagar um pedido sem itens");
        }

        const totalCents = order.items.reduce((total, item) => {
            const lineTotal = item.product.price * item.amount;
            if (item.product.price <= 0 || item.amount <= 0 || !Number.isSafeInteger(lineTotal)) {
                throw new Error("O valor do pedido é inválido");
            }
            return total + lineTotal;
        }, 0);

        if (!Number.isSafeInteger(totalCents) || totalCents <= 0) {
            throw new Error("O valor do pedido é inválido");
        }

        await expireStalePaymentTransactions(order_id);

        const amount = totalCents / 100;
        const pending = await prisma.paymentTransaction.findFirst({
            where: {
                orderId: order_id,
                status: { in: ["pending", "failed", "cancelled"] },
            },
            orderBy: { createdAt: "desc" },
        });

        if (pending && Math.round(Number(pending.amount) * 100) !== totalCents) {
            throw new Error("Já existe uma cobrança pendente para este pedido");
        }

        if (pending?.checkoutUrl) {
            await prisma.order.update({
                where: { id: order_id },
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
        const isMercadoPagoHost = hostname === "mercadopago.com" || hostname.endsWith(".mercadopago.com");
        if (
            apiUrl.protocol !== "https:" ||
            ["localhost", "127.0.0.1", "::1"].includes(hostname) ||
            isMercadoPagoHost
        ) {
            throw new Error(
                "API_PUBLIC_URL deve ser a URL HTTPS pública desta API",
            );
        }
        const notificationUrl = new URL("/webhooks/mercadopago", apiUrl).toString();
        const client = createMercadoPagoClient();
        const transaction = pending
            ? await prisma.$transaction(async (database) => {
                const updated = await database.paymentTransaction.update({
                    where: { id: pending.id },
                    data: { status: "pending" },
                });
                await database.order.update({
                    where: { id: order_id },
                    data: { paymentStatus: "PENDING", paymentMethod: null },
                });
                return updated;
            })
            : await prisma.$transaction(async (database) => {
                const created = await database.paymentTransaction.create({
                    data: {
                        orderId: order_id,
                        idempotencyKey: randomUUID(),
                        method: "CHECKOUT",
                        amount,
                    },
                });
                await database.order.update({
                    where: { id: order_id },
                    data: { paymentStatus: "PENDING", paymentMethod: null },
                });
                return created;
            });

        let preference;
        try {
            preference = await new Preference(client).create({
                body: {
                    items: order.items.map((item) => ({
                        id: item.product.id,
                        title: item.product.name,
                        quantity: item.amount,
                        unit_price: item.product.price / 100,
                        currency_id: "BRL",
                    })),
                    external_reference: transaction.id,
                    notification_url: notificationUrl,
                    expires: true,
                    expiration_date_from: transaction.createdAt.toISOString(),
                    expiration_date_to: new Date(transaction.createdAt.getTime() + 30 * 60 * 1000).toISOString(),
                },
                requestOptions: { idempotencyKey: transaction.idempotencyKey },
            });
        } catch (error) {
            await prisma.$transaction(async (database) => {
                await database.paymentTransaction.update({
                    where: { id: transaction.id },
                    data: { status: "failed" },
                });
                await database.order.update({
                    where: { id: order_id },
                    data: { paymentStatus: "FAILED" },
                });
            });
            throw error;
        }

        const checkoutUrl = preference.init_point ?? preference.sandbox_init_point;
        if (!preference.id || !checkoutUrl) {
            await prisma.$transaction(async (database) => {
                await database.paymentTransaction.update({
                    where: { id: transaction.id },
                    data: { status: "failed" },
                });
                await database.order.update({
                    where: { id: order_id },
                    data: { paymentStatus: "FAILED" },
                });
            });
            throw new Error("O Mercado Pago não retornou um link de pagamento válido");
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
