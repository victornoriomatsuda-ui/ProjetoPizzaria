export function normalizeBrazilianPhone(phone: string): string | null {
  const trimmedPhone = phone.trim();
  const hasInternationalPrefix = trimmedPhone.startsWith("+") || trimmedPhone.startsWith("00");
  let digits = trimmedPhone.replace(/\D/g, "");

  if (trimmedPhone.startsWith("00")) {
    digits = digits.slice(2);
  }

  if (hasInternationalPrefix && !digits.startsWith("55")) {
    return null;
  }

  const normalized =
    !hasInternationalPrefix && (digits.length === 10 || digits.length === 11)
      ? `55${digits}`
      : digits;

  return /^55\d{10,11}$/.test(normalized) ? normalized : null;
}
