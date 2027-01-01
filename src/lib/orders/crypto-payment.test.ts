import { describe, expect, it } from "vitest";
import {
  buildErc20TransferData,
  formatBnbAmount,
  shortenAddress,
  usdToBnbWei,
  usdToUsdtUnits,
} from "./crypto-payment";

const RECIPIENT = "0xABCDEFabcdef1234567890ABCDEFabcdef123456";

describe("usdToUsdtUnits", () => {
  it("converts USD to 18-decimal USDT units on BNB Smart Chain", () => {
    expect(usdToUsdtUnits(49.99)).toBe(BigInt("49990000000000000000"));
    expect(usdToUsdtUnits(0.01)).toBe(BigInt("10000000000000000"));
  });

  it("rejects non-positive or non-finite amounts", () => {
    expect(() => usdToUsdtUnits(0)).toThrow();
    expect(() => usdToUsdtUnits(-5)).toThrow();
    expect(() => usdToUsdtUnits(Number.NaN)).toThrow();
  });
});

describe("usdToBnbWei", () => {
  it("converts USD to BNB wei at the supplied price", () => {
    expect(usdToBnbWei(100, 500)).toBe(BigInt("200000000000000000"));
  });

  it("rounds up to 1e-6 BNB", () => {
    expect(usdToBnbWei(1, 3)).toBe(BigInt("333334000000000000"));
  });

  it("rejects invalid prices", () => {
    expect(() => usdToBnbWei(10, 0)).toThrow();
    expect(() => usdToBnbWei(10, Number.NaN)).toThrow();
  });
});

describe("formatBnbAmount", () => {
  it("formats wei with up to six decimals and trims trailing zeros", () => {
    expect(formatBnbAmount(BigInt("200000000000000000"))).toBe("0.2");
    expect(formatBnbAmount(BigInt("333334000000000000"))).toBe("0.333334");
    expect(formatBnbAmount(BigInt("0"))).toBe("0");
  });
});

describe("buildErc20TransferData", () => {
  it("encodes transfer(address,uint256) calldata", () => {
    const data = buildErc20TransferData(RECIPIENT, usdToUsdtUnits(1));
    expect(data).toBe(
      "0xa9059cbb" +
        "000000000000000000000000abcdefabcdef1234567890abcdefabcdef123456" +
        "0000000000000000000000000000000000000000000000000de0b6b3a7640000",
    );
  });

  it("rejects malformed recipients and amounts", () => {
    expect(() => buildErc20TransferData("not-an-address", BigInt(1))).toThrow();
    expect(() => buildErc20TransferData(RECIPIENT, BigInt(0))).toThrow();
  });
});

describe("shortenAddress", () => {
  it("shortens long addresses and leaves short ones unchanged", () => {
    expect(shortenAddress(RECIPIENT)).toBe("0xABCD…3456");
    expect(shortenAddress("0x1234")).toBe("0x1234");
  });
});
