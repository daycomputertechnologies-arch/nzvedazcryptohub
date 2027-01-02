import {
  BSC_ADD_CHAIN_PARAMS,
  BSC_CHAIN_ID_HEX,
} from "@/lib/orders/crypto-payment";

export type EvmTransactionRequest = {
  to: string;
  value?: bigint;
  data?: `0x${string}`;
};

export type EvmRequestProvider = {
  request<T = unknown>(args: { method: string; params?: unknown[] | object }): Promise<T>;
  accounts?: string[];
  chainId?: string | number;
};

export function parseChainId(value: unknown): number | null {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value === "string") {
    const parsed = value.startsWith("0x") ? Number.parseInt(value, 16) : Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

export function walletErrorMessage(error: unknown): string {
  const message = error instanceof Error ? error.message : typeof error === "string" ? error : "";
  const code = (error as { code?: number } | null)?.code;
  if (code === 4001 || /reject|denied|declined|cancel|closed|reset/i.test(message)) {
    return "Wallet request was cancelled.";
  }
  if (/expired|session.*(delete|disconnect)/i.test(message)) {
    return "Wallet session expired. Connect again.";
  }
  if (/no wallet account|not configured/i.test(message)) {
    return message;
  }
  return "Wallet request failed. Try again or pay using the address above.";
}

export async function switchProviderToBsc(
  provider: EvmRequestProvider,
): Promise<void> {
  try {
    await provider.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: BSC_CHAIN_ID_HEX }],
    });
  } catch (err) {
    const code = (err as { code?: number } | null)?.code;
    const message = err instanceof Error ? err.message : "";
    if (code === 4902 || /unrecognized chain|not added|unknown chain/i.test(message)) {
      await provider.request({
        method: "wallet_addEthereumChain",
        params: [BSC_ADD_CHAIN_PARAMS],
      });
      await provider.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: BSC_CHAIN_ID_HEX }],
      });
      return;
    }
    throw err;
  }
}

export async function sendProviderTransaction(
  provider: EvmRequestProvider,
  from: string,
  tx: EvmTransactionRequest,
): Promise<string> {
  if (!from) throw new Error("No wallet account is connected.");

  const request: Record<string, string> = { from, to: tx.to };
  if (tx.data) request.data = tx.data;
  if (tx.value !== undefined) request.value = `0x${tx.value.toString(16)}`;

  const hash = await provider.request<unknown>({
    method: "eth_sendTransaction",
    params: [request],
  });
  if (typeof hash !== "string" || !hash) {
    throw new Error("Wallet did not return a transaction hash.");
  }
  return hash;
}
