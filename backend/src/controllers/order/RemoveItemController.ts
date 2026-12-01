import { Request, Response } from "express";
import { RemoveItemOrderService } from "../../services/order/RemoveItemOrderService";

export class RemoveItemController {
    async handle(req: Request, res: Response) {
        const { item_id, order_id } = req.body;

        const removeItem = new RemoveItemOrderService();
        const result = await removeItem.execute({ item_id, order_id });

        return res.status(200).json(result);
    }
}
