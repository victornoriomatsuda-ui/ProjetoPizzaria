import { Request, Response } from "express";
import { CreateCustomerService } from "../../services/customer/CreateCustomerService";

export class CreateCustomerController {
  async handle(req: Request, res: Response) {
    const { phone, address } = req.body;
    const createCustomerService = new CreateCustomerService();
    try {
      const customer = await createCustomerService.execute({ phone, address });
      return res.status(201).json(customer);
    } catch (error) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === "P2002"
      ) {
        return res.status(409).json({
          error: "Já existe um cliente cadastrado com esse telefone",
        });
      }

      throw error;
    }
  }
}
