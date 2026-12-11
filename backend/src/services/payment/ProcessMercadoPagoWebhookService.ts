import { Payment } from "mercadopago";
import { createMercadoPagoClient } from "../../config/mercadoPago";
import { prisma } from "../../prisma";

interface ProcessMercadoPagoWebhookServiceProps {
    paymentId: string;
}

const paymentStatuses: Record<string, "PENDING" | "PAID" | "FAILED" | "CANCELLED" | "REFUNDED"> = {
    approved: "PAID",
    pending: "PENDING",
    in_process: "PENDING",
    in_mediation: "PENDING",
    authorized: "PENDING",
    rejected: "FAILED",
    cancelled: "CANCELLED",
    refunded: "REFUNDED",
    charged_back: "REFUNDED",
};

export class ProcessMercadoPagoWebhookService {
    async execute({ paymentId }: ProcessMercadoPagoWebhookServiceProps) {
        const client = createMercadoPagoClient();
        const payment = await new Payment(client).get({ id: paymentId });

        if (!payment.id || !payment.external_reference || !payment.status) {
            return;
        }

        const transaction = await prisma.paymentTransaction.findUnique({
            where: { id: payment.external_reference },
            include: { orders: { select: { id: true } } },
        });
        if (!transaction) {
            return;
        }

        const expectedCents = Math.round(Number(transaction.amount) * 100);
        const paidCents = Math.round((payment.transaction_amount ?? Number.NaN) * 100);
        if (
            !Number.isSafeInteger(paidCents) ||
            paidCents !== expectedCents ||
            payment.currency_id !== "BRL"
        ) {
            throw new Error("O valor ou a moeda do pagamento não corresponde ao pedido");
        }

        const paymentStatus = paymentStatuses[payment.status];
        const eventKey = `payment:${payment.id}:${payment.status}`;

        await prisma.$transaction(async (database) => {
            const processedEvent = await database.paymentWebhookEvent.findUnique({
                where: { eventKey },
            });
            if (processedEvent) {
                return;
            }

            await database.paymentWebhookEvent.create({
                data: {
                    eventKey,
                    eventType: `payment.${payment.status}`,
                    processedAt: new Date(),
                },
            });

            await database.paymentTransaction.update({
                where: { id: transaction.id },
                data: {
                    providerPaymentId: String(payment.id),
                    status: paymentStatus?.toLowerCase() ?? payment.status,
                },
            });

            if (paymentStatus) {
                const paymentMethod =
                    payment.payment_method_id === "pix" || payment.payment_type_id === "bank_transfer"
                        ? "PIX"
                        : payment.payment_type_id === "credit_card" ||
                            payment.payment_type_id === "debit_card"
                          ? "CARD"
                          : undefined;

                const orderIds = [
                    ...new Set([
                        transaction.orderId,
                        ...transaction.orders.map((order) => order.id),
                    ]),
                ];

                await database.order.updateMany({
                    where: { id: { in: orderIds } },
                    data: {
                        paymentStatus,
                        ...(payment.status === "approved" && paymentMethod ? { paymentMethod } : {}),
                    },
                });
            }
        });
    }
}
