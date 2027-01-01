export type PaymentMethod = "bank_transfer" | "crypto_usdt" | "crypto_usdt_bnb" | "crypto_bnb";

export type CryptoPaymentMethod = Exclude<PaymentMethod, "bank_transfer">;

export function parsePaymentMethod(value: string): PaymentMethod {
  return value === "crypto_usdt" || value === "crypto_usdt_bnb" || value === "crypto_bnb"
    ? value
    : "bank_transfer";
}

export function isCryptoPaymentMethod(method: PaymentMethod): method is CryptoPaymentMethod {
  return method !== "bank_transfer";
}
