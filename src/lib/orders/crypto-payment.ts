export const BSC_CHAIN_ID = 56;
export const BSC_CHAIN_ID_HEX = "0x38";
export const BSC_EXPLORER_URL = "https://bscscan.com";
export const BSC_USDT_CONTRACT = "0x55d398326f99059fF775485246999027B3197955";
export const BSC_USDT_DECIMALS = 18;

export const BSC_ADD_CHAIN_PARAMS = {
  chainId: BSC_CHAIN_ID_HEX,
  chainName: "BNB Smart Chain Mainnet",
  nativeCurrency: { name: "BNB", symbol: "BNB", decimals: 18 },
  rpcUrls: ["https://bsc-dataseed.binance.org"],
  blockExplorerUrls: [BSC_EXPLORER_URL],
} as const;

export type EvmCryptoPaymentMethod = "crypto_usdt_bnb" | "crypto_bnb";

export type BnbPriceState =
  | { status: "loading" }
  | { status: "ready"; usd: number }
  | { status: "error" };

function parseDecimalToUnits(value: number, decimals: number): bigint {
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error("Invalid payment amount");
  }
  const [whole, fraction = ""] = value.toFixed(8).split(".");
  const paddedFraction = (fraction + "0".repeat(decimals)).slice(0, decimals);
  return BigInt(whole) * BigInt(10) ** BigInt(decimals) + BigInt(paddedFraction || "0");
}

/** USDT on BNB Smart Chain (BEP-20) uses 18 decimals and is pegged 1:1 to USD. */
export function usdToUsdtUnits(amountUsd: number): bigint {
  return parseDecimalToUnits(amountUsd, BSC_USDT_DECIMALS);
}

/** Convert a USD total to BNB wei, rounded up to 1e-6 BNB so the recipient never receives less. */
export function usdToBnbWei(amountUsd: number, bnbPriceUsd: number): bigint {
  if (!Number.isFinite(amountUsd) || amountUsd <= 0) {
    throw new Error("Invalid payment amount");
  }
  if (!Number.isFinite(bnbPriceUsd) || bnbPriceUsd <= 0) {
    throw new Error("Invalid BNB price");
  }
  const microBnb = BigInt(Math.ceil((amountUsd / bnbPriceUsd) * 1_000_000));
  if (microBnb <= BigInt(0)) {
    throw new Error("Payment amount is too small");
  }
  return microBnb * BigInt(10) ** BigInt(12);
}

export function formatBnbAmount(wei: bigint): string {
  const whole = wei / BigInt(10) ** BigInt(18);
  const fraction = (wei % BigInt(10) ** BigInt(18))
    .toString()
    .padStart(18, "0")
    .slice(0, 6)
    .replace(/0+$/, "");
  return fraction ? `${whole}.${fraction}` : whole.toString();
}

/** Encode an ERC-20 `transfer(address,uint256)` call as hex calldata. */
export function buildErc20TransferData(to: string, amountUnits: bigint): `0x${string}` {
  const recipient = to.trim().replace(/^0x/i, "").toLowerCase();
  if (!/^[0-9a-f]{40}$/.test(recipient)) {
    throw new Error("Invalid recipient address");
  }
  if (amountUnits <= BigInt(0)) {
    throw new Error("Invalid transfer amount");
  }
  const selector = "a9059cbb";
  const paddedRecipient = recipient.padStart(64, "0");
  const paddedAmount = amountUnits.toString(16).padStart(64, "0");
  return `0x${selector}${paddedRecipient}${paddedAmount}`;
}

export function shortenAddress(address: string, chars = 4): string {
  if (address.length <= chars * 2 + 2) return address;
  return `${address.slice(0, chars + 2)}…${address.slice(-chars)}`;
}
