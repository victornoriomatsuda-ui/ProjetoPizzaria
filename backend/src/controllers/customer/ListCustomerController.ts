import { Request, Response } from "express";
import { ListCustomerService } from "../../services/customer/ListCustomerService";

export class ListCustomerController {
  async handle(req: Request, res: Response) {
    const { phone } = req.query;
    const listCustomerService = new ListCustomerService();
    const customers = await listCustomerService.execute(phone as string);
    res.json(customers);
  }
}
