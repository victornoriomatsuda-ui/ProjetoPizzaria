import { prisma } from "../../prisma";
import { normalizeBrazilianPhone } from "../../utils/phone";

interface CreateCustomerProps {
  phone: string;
  address: string;
}

export class CreateCustomerService {
  async execute({ phone, address }: CreateCustomerProps) {
    const normalizedPhone = normalizeBrazilianPhone(phone);
    if (!normalizedPhone) {
      throw new Error("Telefone brasileiro inválido");
    }

    return prisma.customer.create({
      data: {
        phone: normalizedPhone,
        address: address.trim(),
      },
    });
  }
}
