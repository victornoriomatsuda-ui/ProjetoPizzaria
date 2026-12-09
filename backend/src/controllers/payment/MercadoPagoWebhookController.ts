import { InvalidWebhookSignatureError, WebhookSignatureValidator } from "mercadopago";
import { Request, Response } from "express";
import { ProcessMercadoPagoWebhookService } from "../../services/payment/ProcessMercadoPagoWebhookService";

export class MercadoPagoWebhookController {
    async handle(req: Request, res: Response) {
        const topic = req.query.type ?? req.query.topic ?? req.body?.type ?? req.body?.topic;
        if (topic !== "payment") {
            return res.status(200).json({ received: true, ignored: true });
        }

        const secret = process.env.MERCADOPAGO_WEBHOOK_SECRET;
        if (!secret || !process.env.MERCADOPAGO_ACCESS_TOKEN) {
            return res.status(503).json({
                error: "Webhook do Mercado Pago não está configurado no servidor",
            });
        }

        const queryDataId = req.query["data.id"];
        if (typeof queryDataId !== "string" || !/^\d+$/.test(queryDataId)) {
            return res.status(400).json({ error: "Identificador de pagamento inválido" });
        }

        try {
            WebhookSignatureValidator.validate({
                xSignature: req.header("x-signature"),
                xRequestId: req.header("x-request-id"),
                dataId: queryDataId,
                secret,
                toleranceSeconds: 300,
            });
        } catch (error) {
            if (error instanceof InvalidWebhookSignatureError) {
                return res.status(401).json({ error: "Assinatura do webhook inválida" });
            }
            throw error;
        }

        await new ProcessMercadoPagoWebhookService().execute({ paymentId: queryDataId });

        return res.status(200).json({ received: true });
    }
}
