import { prisma } from "../../prisma";

export class ListCustomerService {
  async execute(phone: string) {
    const customer = await prisma.customer.findUnique({
      where: {
        phone: phone,
      },
      select: {
        phone: true,
        address: true,
      },
    });
    return customer;
  }
}
