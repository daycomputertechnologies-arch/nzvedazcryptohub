import { afterEach, describe, expect, it, vi } from "vitest";
import { getCryptoWallets, getCryptoWalletForPayment } from "./wallets";

const VALID_USDT = "7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU";
const VALID_BNB = "0xABCDEFabcdef1234567890ABCDEFabcdef123456";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("getCryptoWallets", () => {
  it("returns null addresses when env vars are missing or blank", () => {
    vi.stubEnv("NEXT_PUBLIC_USDT_WALLET_ADDRESS", "");
    vi.stubEnv("NEXT_PUBLIC_BNB_WALLET_ADDRESS", "   ");
    expect(getCryptoWallets()).toEqual({ usdt: null, bnb: null });
  });

  it("rejects malformed addresses", () => {
    vi.stubEnv("NEXT_PUBLIC_USDT_WALLET_ADDRESS", "not-a-solana-address");
    vi.stubEnv("NEXT_PUBLIC_BNB_WALLET_ADDRESS", "not-an-address");
    expect(getCryptoWallets()).toEqual({ usdt: null, bnb: null });
  });

  it("rejects an EVM address for USDT and a Solana address for BNB", () => {
    vi.stubEnv("NEXT_PUBLIC_USDT_WALLET_ADDRESS", VALID_BNB);
    vi.stubEnv("NEXT_PUBLIC_BNB_WALLET_ADDRESS", VALID_USDT);
    expect(getCryptoWallets()).toEqual({ usdt: null, bnb: null });
  });

  it("trims and returns valid Solana USDT and EVM BNB addresses", () => {
    vi.stubEnv("NEXT_PUBLIC_USDT_WALLET_ADDRESS", `  ${VALID_USDT}  `);
    vi.stubEnv("NEXT_PUBLIC_BNB_WALLET_ADDRESS", VALID_BNB);
    expect(getCryptoWallets()).toEqual({ usdt: VALID_USDT, bnb: VALID_BNB });
  });
});

describe("getCryptoWalletForPayment", () => {
  it("maps each crypto method to its configured wallet only", () => {
    vi.stubEnv("NEXT_PUBLIC_USDT_WALLET_ADDRESS", VALID_USDT);
    vi.stubEnv("NEXT_PUBLIC_BNB_WALLET_ADDRESS", "");
    expect(getCryptoWalletForPayment("crypto_usdt")).toBe(VALID_USDT);
    expect(getCryptoWalletForPayment("crypto_usdt_bnb")).toBeNull();
    expect(getCryptoWalletForPayment("crypto_bnb")).toBeNull();
    expect(getCryptoWalletForPayment("bank_transfer")).toBeNull();
  });

  it("uses the BNB EVM wallet for both BNB and USDT BEP-20", () => {
    vi.stubEnv("NEXT_PUBLIC_USDT_WALLET_ADDRESS", "");
    vi.stubEnv("NEXT_PUBLIC_BNB_WALLET_ADDRESS", VALID_BNB);
    expect(getCryptoWalletForPayment("crypto_usdt_bnb")).toBe(VALID_BNB);
    expect(getCryptoWalletForPayment("crypto_bnb")).toBe(VALID_BNB);
    expect(getCryptoWalletForPayment("crypto_usdt")).toBeNull();
  });
});
