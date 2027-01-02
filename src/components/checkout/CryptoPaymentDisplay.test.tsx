import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CryptoPaymentDisplay } from "./CryptoPaymentDisplay";

vi.mock("./WalletConnectPayment", () => ({
  WalletConnectPayment: ({
    paymentMethod,
    receivingAddress,
  }: {
    paymentMethod: string;
    receivingAddress: string;
  }) => (
    <div data-testid="walletconnect-payment">
      {paymentMethod}:{receivingAddress}
    </div>
  ),
}));

const SOLANA_ADDRESS = "7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU";
const EVM_ADDRESS = "0xABCDEFabcdef1234567890ABCDEFabcdef123456";

describe("CryptoPaymentDisplay", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("shows the receiving address, QR code and copy button", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });
    Object.defineProperty(window, "isSecureContext", {
      value: true,
      configurable: true,
    });

    render(
      <CryptoPaymentDisplay
        address={SOLANA_ADDRESS}
        paymentMethod="crypto_usdt"
        amountUsd={49.99}
      />,
    );

    expect(screen.getByText(SOLANA_ADDRESS)).toBeInTheDocument();
    expect(screen.getByText("49.99 USDT")).toBeInTheDocument();
    expect(screen.getByText("Solana (SOL)")).toBeInTheDocument();

    const qr = screen.getByTestId("crypto-address-qr");
    expect(qr.querySelector("svg")).not.toBeNull();
    expect(qr.textContent).toContain(SOLANA_ADDRESS);

    await user.click(screen.getByRole("button", { name: "Copy crypto wallet address" }));
    expect(writeText).toHaveBeenCalledWith(SOLANA_ADDRESS);
    expect(screen.getByRole("status")).toHaveTextContent("Wallet address copied");
  });

  it("does not render WalletConnect for Solana USDT", () => {
    render(
      <CryptoPaymentDisplay
        address={SOLANA_ADDRESS}
        paymentMethod="crypto_usdt"
        amountUsd={10}
        walletConnectProjectId="test-project"
        onTransactionHash={vi.fn()}
      />,
    );

    expect(screen.queryByTestId("walletconnect-payment")).not.toBeInTheDocument();
  });

  it("renders WalletConnect for EVM payment methods and forwards the tx hash handler", () => {
    const onTransactionHash = vi.fn();
    render(
      <CryptoPaymentDisplay
        address={EVM_ADDRESS}
        paymentMethod="crypto_usdt_bnb"
        amountUsd={25}
        walletConnectProjectId="test-project"
        onTransactionHash={onTransactionHash}
      />,
    );

    expect(screen.getByText("25.00 USDT")).toBeInTheDocument();
    expect(screen.getByText("BNB Smart Chain (BEP-20)")).toBeInTheDocument();
    expect(screen.getByTestId("walletconnect-payment")).toHaveTextContent(
      `crypto_usdt_bnb:${EVM_ADDRESS}`,
    );
  });

  it("fetches the live BNB price and shows the BNB equivalent", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ symbol: "BNB", usd: 500 }),
    });
    vi.stubGlobal("fetch", fetchMock);

    render(
      <CryptoPaymentDisplay
        address={EVM_ADDRESS}
        paymentMethod="crypto_bnb"
        amountUsd={25}
        onTransactionHash={vi.fn()}
      />,
    );

    expect(
      screen.getByText("the USD equivalent of $25.00 in BNB"),
    ).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/crypto/bnb-price",
      expect.objectContaining({ cache: "no-store" }),
    );

    expect(await screen.findByText("0.05 BNB (≈ $25.00 USD)")).toBeInTheDocument();
    expect(screen.getByTestId("bnb-quote")).toHaveTextContent("Live BNB price: $500");
  });

  it("falls back to USD wording when live BNB price is unavailable", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));

    render(
      <CryptoPaymentDisplay
        address={EVM_ADDRESS}
        paymentMethod="crypto_bnb"
        amountUsd={25}
        onTransactionHash={vi.fn()}
      />,
    );

    expect(
      await screen.findByText(/Live BNB price is unavailable right now/),
    ).toBeInTheDocument();
    expect(screen.getByText("the USD equivalent of $25.00 in BNB")).toBeInTheDocument();
  });
});
