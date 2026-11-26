import { Request, Response } from "express";
import { ListProductsService } from "../../services/product/ListProductsService";

export class ListProductsController {
    async handle(req: Request, res: Response) {
        const disabled = req.query.disabled === "true";
        const listProducts = new ListProductsService();
        const products = await listProducts.execute({ disabled });

        return res.json(products);
    }
}
