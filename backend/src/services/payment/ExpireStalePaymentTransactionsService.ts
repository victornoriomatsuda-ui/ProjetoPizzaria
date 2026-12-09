import { prisma } from "../../prisma";

const checkoutLifetimeMs = 30 * 60 * 1000;

export async function expireStalePaymentTransactions(orderId: string) {
    await prisma.paymentTransaction.updateMany({
        where: {
            orderId,
            status: { in: ["pending", "failed", "cancelled"] },
            createdAt: { lt: new Date(Date.now() - checkoutLifetimeMs) },
        },
        data: { status: "expired" },
    });
}
