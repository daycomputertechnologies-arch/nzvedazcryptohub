export type PaymentMethod = "bank_transfer" | "crypto_usdt" | "crypto_usdt_bnb" | "crypto_bnb";

export function parsePaymentMethod(value: string): PaymentMethod {
  return value === "crypto_usdt" || value === "crypto_usdt_bnb" || value === "crypto_bnb"
    ? value
    : "bank_transfer";
}
