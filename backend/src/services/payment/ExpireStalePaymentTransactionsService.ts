import { prisma } from "../../prisma";

const checkoutLifetimeMs = 30 * 60 * 1000;

export async function expireStalePaymentTransactions(orderIds: string | string[]) {
    const ids = Array.isArray(orderIds) ? orderIds : [orderIds];

    await prisma.paymentTransaction.updateMany({
        where: {
            OR: [
                { orderId: { in: ids } },
                { orders: { some: { id: { in: ids } } } },
            ],
            status: { in: ["pending", "failed", "cancelled"] },
            createdAt: { lt: new Date(Date.now() - checkoutLifetimeMs) },
        },
        data: { status: "expired" },
    });
}
