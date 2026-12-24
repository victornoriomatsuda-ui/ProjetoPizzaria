import { Request, Response } from "express";
import { ListCustomerService } from "../../services/customer/ListCustomerService";

export class ListCustomerController {
  async handle(req: Request, res: Response) {
    const { phone } = req.query;
    if (typeof phone !== "string") {
      return res.status(400).json({ error: "Telefone inválido" });
    }

    const listCustomerService = new ListCustomerService();
    const customer = await listCustomerService.execute(phone);
    return res.json(customer);
  }
}
