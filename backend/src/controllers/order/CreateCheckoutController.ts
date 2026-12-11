import { Request, Response } from "express";
import { CreateCheckoutService } from "../../services/payment/CreateCheckoutService";

export class CreateCheckoutController {
    async handle(req: Request, res: Response) {
        const requiredEnvironmentVariables = [
            "MERCADOPAGO_ACCESS_TOKEN",
            "MERCADOPAGO_WEBHOOK_SECRET",
            "API_PUBLIC_URL",
        ] as const;
        const missingEnvironmentVariables = requiredEnvironmentVariables.filter(
            (name) => !process.env[name],
        );

        if (missingEnvironmentVariables.length > 0) {
            return res.status(503).json({
                error: `Mercado Pago não está configurado no servidor. Variáveis ausentes: ${missingEnvironmentVariables.join(", ")}`,
            });
        }

        const { order_id, order_ids } = req.body;
        const checkout = await new CreateCheckoutService().execute({
            order_ids: order_ids ?? [order_id],
        });

        return res.status(checkout.reused ? 200 : 201).json({
            transaction_id: checkout.transactionId,
            checkout_url: checkout.checkoutUrl,
            amount: checkout.amount,
        });
    }
}
