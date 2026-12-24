import { prisma } from "../../prisma";
import { normalizeBrazilianPhone } from "../../utils/phone";

export class ListCustomerService {
  async execute(phone: string) {
    const normalizedPhone = normalizeBrazilianPhone(phone);
    if (!normalizedPhone) {
      throw new Error("Telefone brasileiro inválido");
    }

    const customer = await prisma.customer.findUnique({
      where: {
        phone: normalizedPhone,
      },
      select: {
        phone: true,
        address: true,
      },
    });
    return customer;
  }
}
