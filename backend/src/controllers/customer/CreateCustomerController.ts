import { Request, Response } from "express";
import { CreateCustomerService } from "../../services/customer/CreateCustomerService";

export class CreateCustomerController {
  async handle(req: Request, res: Response) {
    const { phone, address } = req.body;
    const createCustomerService = new CreateCustomerService();
    try {
      const customer = await createCustomerService.execute({ phone, address });
      return res.status(201).json(customer);
    } catch (err) {
      return res.status(400).json();
    }
  }
}
