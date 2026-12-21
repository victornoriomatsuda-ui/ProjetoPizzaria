import { prisma } from "../../prisma";

interface CreateCustomerProps {
  phone: string;
  address: string;
}

export class CreateCustomerService {
  async execute({ phone, address }: CreateCustomerProps) {
    try {
      const customer = await prisma.customer.create({
        data: {
          phone: phone,
          address: address,
        },
      });
      return customer;
    } catch (err) {
      throw new Error("Falha ao criar cliente");
    }
  }
}
