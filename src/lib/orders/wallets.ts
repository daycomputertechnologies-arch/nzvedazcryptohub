import type { PaymentMethod } from "./payment";

const EVM_ADDRESS_PATTERN = /^0x[a-fA-F0-9]{40}$/;
const SOLANA_ADDRESS_PATTERN = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

function normalizeEvmAddress(value: string | undefined): string | null {
  const trimmed = value?.trim() ?? "";
  return EVM_ADDRESS_PATTERN.test(trimmed) ? trimmed : null;
}

function normalizeSolanaAddress(value: string | undefined): string | null {
  const trimmed = value?.trim() ?? "";
  return SOLANA_ADDRESS_PATTERN.test(trimmed) ? trimmed : null;
}

export function getCryptoWallets(): { usdt: string | null; bnb: string | null } {
  return {
    usdt: normalizeSolanaAddress(process.env.NEXT_PUBLIC_USDT_WALLET_ADDRESS),
    bnb: normalizeEvmAddress(process.env.NEXT_PUBLIC_BNB_WALLET_ADDRESS),
  };
}

export function getCryptoWalletForPayment(paymentMethod: PaymentMethod): string | null {
  const wallets = getCryptoWallets();
  if (paymentMethod === "crypto_usdt") return wallets.usdt;
  if (paymentMethod === "crypto_usdt_bnb" || paymentMethod === "crypto_bnb") return wallets.bnb;
  return null;
}
