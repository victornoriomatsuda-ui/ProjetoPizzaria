import { Request, Response } from "express";
import { CreateOrderService } from "../../services/order/CreateOrdersService";

export class CreateOrderController {
    async handle(req: Request, res: Response ) {
        const createOrder = new CreateOrderService();
        const order = await createOrder.execute(req.body);

        return res.status(201).json(order);
    }
}
