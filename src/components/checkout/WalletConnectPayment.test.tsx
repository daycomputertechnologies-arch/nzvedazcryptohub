import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  BSC_USDT_CONTRACT,
  buildErc20TransferData,
  usdToUsdtUnits,
} from "@/lib/orders/crypto-payment";
import { WalletConnectPayment } from "./WalletConnectPayment";

const mocks = vi.hoisted(() => ({
  useWalletConnect: vi.fn(),
}));

vi.mock("@/lib/walletconnect", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/walletconnect")>();
  return { ...actual, useWalletConnect: mocks.useWalletConnect };
});

const RECIPIENT = "0xABCDEFabcdef1234567890ABCDEFabcdef123456";
const CONNECTED = "0x1111111111111111111111111111111111111111";

function hookState(overrides: Record<string, unknown> = {}) {
  return {
    isSupported: true,
    address: null,
    chainId: null,
    connecting: false,
    error: null,
    clearError: vi.fn(),
    connect: vi.fn().mockResolvedValue(undefined),
    disconnect: vi.fn().mockResolvedValue(undefined),
    switchToBsc: vi.fn().mockResolvedValue(undefined),
    sendTransaction: vi.fn().mockResolvedValue("0xabc123"),
    ...overrides,
  };
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  mocks.useWalletConnect.mockReset();
});

describe("WalletConnectPayment", () => {
  it("shows a fallback note when WalletConnect is not configured", () => {
    mocks.useWalletConnect.mockReturnValue(hookState({ isSupported: false }));
    render(
      <WalletConnectPayment
        paymentMethod="crypto_usdt_bnb"
        receivingAddress={RECIPIENT}
        amountUsd={25}
        projectId={undefined}
        bnbPrice={{ status: "loading" }}
        onTransactionHash={vi.fn()}
      />,
    );

    expect(
      screen.getByText(/Wallet connection is currently unavailable/i),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /connect wallet/i })).not.toBeInTheDocument();
  });

  it("calls connect when the connect button is clicked", async () => {
    const user = userEvent.setup();
    const state = hookState();
    mocks.useWalletConnect.mockReturnValue(state);
    render(
      <WalletConnectPayment
        paymentMethod="crypto_usdt_bnb"
        receivingAddress={RECIPIENT}
        amountUsd={25}
        projectId="project-id"
        bnbPrice={{ status: "loading" }}
        onTransactionHash={vi.fn()}
      />,
    );

    await user.click(screen.getByRole("button", { name: /connect wallet/i }));
    expect(state.connect).toHaveBeenCalledTimes(1);
  });

  it("switches to BNB Chain and sends a USDT BEP-20 transfer", async () => {
    const user = userEvent.setup();
    const state = hookState({ address: CONNECTED, chainId: 1 });
    mocks.useWalletConnect.mockReturnValue(state);
    const onTransactionHash = vi.fn();

    render(
      <WalletConnectPayment
        paymentMethod="crypto_usdt_bnb"
        receivingAddress={RECIPIENT}
        amountUsd={25}
        projectId="project-id"
        bnbPrice={{ status: "loading" }}
        onTransactionHash={onTransactionHash}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Pay 25.00 USDT" }));

    expect(state.switchToBsc).toHaveBeenCalledTimes(1);
    expect(state.sendTransaction).toHaveBeenCalledWith({
      to: BSC_USDT_CONTRACT,
      data: buildErc20TransferData(RECIPIENT, usdToUsdtUnits(25)),
    });
    expect(onTransactionHash).toHaveBeenCalledWith("0xabc123");
    expect(screen.getByText("Transaction submitted")).toBeInTheDocument();
    expect(screen.getByText("0xabc123")).toBeInTheDocument();
  });

  it("converts the USD total to BNB and sends native BNB", async () => {
    const user = userEvent.setup();
    const state = hookState({ address: CONNECTED, chainId: 56 });
    mocks.useWalletConnect.mockReturnValue(state);
    const onTransactionHash = vi.fn();

    render(
      <WalletConnectPayment
        paymentMethod="crypto_bnb"
        receivingAddress={RECIPIENT}
        amountUsd={25}
        projectId="project-id"
        bnbPrice={{ status: "ready", usd: 500 }}
        onTransactionHash={onTransactionHash}
      />,
    );

    const payButton = await screen.findByRole("button", { name: "Pay 0.05 BNB" });
    await user.click(payButton);

    await waitFor(() => expect(state.sendTransaction).toHaveBeenCalledTimes(1));
    expect(state.switchToBsc).not.toHaveBeenCalled();
    expect(state.sendTransaction).toHaveBeenCalledWith({
      to: RECIPIENT,
      value: BigInt("50000000000000000"),
    });
    expect(onTransactionHash).toHaveBeenCalledWith("0xabc123");
  });

  it("detects installed browser wallet extensions and pays directly with the chosen one", async () => {
    const user = userEvent.setup();
    const request = vi.fn(async ({ method }: { method: string }) => {
      if (method === "eth_requestAccounts") return [CONNECTED];
      if (method === "eth_chainId") return "0x38";
      if (method === "eth_sendTransaction") return "0xinjected";
      return null;
    });
    const metamask = { request, on: vi.fn(), removeListener: vi.fn(), isMetaMask: true };
    const trust = {
      request: vi.fn(),
      on: vi.fn(),
      removeListener: vi.fn(),
      isTrustWallet: true,
    };
    vi.stubGlobal("ethereum", { ...metamask, providers: [metamask, trust] });

    const wcState = hookState();
    mocks.useWalletConnect.mockReturnValue(wcState);
    const onTransactionHash = vi.fn();

    render(
      <WalletConnectPayment
        paymentMethod="crypto_usdt_bnb"
        receivingAddress={RECIPIENT}
        amountUsd={25}
        projectId="project-id"
        bnbPrice={{ status: "loading" }}
        onTransactionHash={onTransactionHash}
      />,
    );

    const metamaskButton = await screen.findByRole("button", { name: "Connect MetaMask" });
    expect(screen.getByRole("button", { name: "Connect Trust Wallet" })).toBeInTheDocument();

    await user.click(metamaskButton);
    expect(await screen.findByText(/via MetaMask/)).toBeInTheDocument();
    expect(wcState.connect).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Pay 25.00 USDT" }));
    await waitFor(() => expect(request).toHaveBeenCalledWith({
      method: "eth_sendTransaction",
      params: [
        {
          from: CONNECTED,
          to: BSC_USDT_CONTRACT,
          data: buildErc20TransferData(RECIPIENT, usdToUsdtUnits(25)),
        },
      ],
    }));
    expect(onTransactionHash).toHaveBeenCalledWith("0xinjected");
  });

  it("discovers EIP-6963 wallets announced in the browser", async () => {
    const provider = {
      request: vi.fn(async ({ method }: { method: string }) => {
        if (method === "eth_requestAccounts") return [CONNECTED];
        if (method === "eth_chainId") return "0x38";
        return null;
      }),
      on: vi.fn(),
      removeListener: vi.fn(),
    };
    mocks.useWalletConnect.mockReturnValue(hookState());

    render(
      <WalletConnectPayment
        paymentMethod="crypto_usdt_bnb"
        receivingAddress={RECIPIENT}
        amountUsd={25}
        projectId="project-id"
        bnbPrice={{ status: "loading" }}
        onTransactionHash={vi.fn()}
      />,
    );

    expect(
      await screen.findByText(/No browser wallet extension detected/i),
    ).toBeInTheDocument();

    await act(async () => {
      window.dispatchEvent(
        new CustomEvent("eip6963:announceProvider", {
          detail: {
            info: {
              uuid: "rabby-uuid",
              name: "Rabby Wallet",
              icon: "data:image/svg+xml;base64,AA==",
              rdns: "io.rabby",
            },
            provider,
          },
        }),
      );
    });

    expect(
      await screen.findByRole("button", { name: "Connect Rabby Wallet" }),
    ).toBeInTheDocument();
  });

  it("shows a pay error when the wallet rejects", async () => {
    const user = userEvent.setup();
    const sendTransaction = vi.fn().mockRejectedValue(new Error("User rejected the request"));
    mocks.useWalletConnect.mockReturnValue(
      hookState({ address: CONNECTED, chainId: 56, sendTransaction }),
    );

    render(
      <WalletConnectPayment
        paymentMethod="crypto_usdt_bnb"
        receivingAddress={RECIPIENT}
        amountUsd={25}
        projectId="project-id"
        bnbPrice={{ status: "loading" }}
        onTransactionHash={vi.fn()}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Pay 25.00 USDT" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Wallet request was cancelled.");
  });
});
