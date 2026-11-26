import { Request, Response } from "express";
import { ListProductsByCategoryService } from "../../services/product/ListProductsByCategoryService";

export class ListProductsByCategoryController {
    async handle(req: Request, res: Response) {
        const { category_id } = req.query as { category_id: string };
        const listProducts = new ListProductsByCategoryService();
        const products = await listProducts.execute({ category_id });

        return res.json(products);
    }
}
