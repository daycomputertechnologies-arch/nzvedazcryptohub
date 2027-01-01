"use client";

import type EthereumProvider from "@walletconnect/ethereum-provider";
import { useCallback, useEffect, useState } from "react";
import {
  BSC_ADD_CHAIN_PARAMS,
  BSC_CHAIN_ID,
  BSC_CHAIN_ID_HEX,
} from "@/lib/orders/crypto-payment";

type ProviderCache = {
  projectId: string;
  promise: Promise<EthereumProvider>;
};

let providerCache: ProviderCache | null = null;

function loadProvider(projectId: string): Promise<EthereumProvider> {
  if (providerCache?.projectId === projectId) return providerCache.promise;

  const promise = import("@walletconnect/ethereum-provider").then(({ EthereumProvider }) =>
    EthereumProvider.init({
      projectId,
      chains: [BSC_CHAIN_ID],
      optionalChains: [1, 137],
      showQrModal: true,
      // WalletConnect logs rejected/cancelled modal requests with console.error,
      // which triggers the Next.js dev error overlay for normal user cancellations.
      logger: "silent",
      metadata: {
        name: "NZVEDAZ Crypto Hub",
        description: "Pay for courses with crypto on BNB Smart Chain",
        url: window.location.origin,
        icons: [`${window.location.origin}/icons/icon-192.png`],
      },
      qrModalOptions: { themeMode: "dark" },
    }),
  );

  promise.catch(() => {
    if (providerCache?.promise === promise) providerCache = null;
  });

  providerCache = { projectId, promise };
  return promise;
}

function parseChainId(value: string | number | undefined | null): number | null {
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

export type EvmTransactionRequest = {
  to: string;
  value?: bigint;
  data?: `0x${string}`;
};

export function useWalletConnect(projectId: string | undefined) {
  const [address, setAddress] = useState<string | null>(null);
  const [chainId, setChainId] = useState<number | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!projectId) return;

    let active = true;
    let attached: EthereumProvider | null = null;

    const handleAccountsChanged = (accounts: string[]) => {
      if (!active) return;
      const next = Array.isArray(accounts) && accounts[0] ? accounts[0] : null;
      setAddress(next);
      if (!next) setChainId(null);
    };
    const handleChainChanged = (nextChainId: string | number) => {
      if (!active) return;
      setChainId(parseChainId(nextChainId));
    };
    const handleDisconnect = () => {
      if (!active) return;
      setAddress(null);
      setChainId(null);
    };
    let handleConnect: (() => void) | null = null;

    loadProvider(projectId)
      .then((provider) => {
        if (!active) return;
        attached = provider;
        handleConnect = () => {
          if (!active) return;
          setAddress(provider.accounts?.[0] ?? null);
          setChainId(parseChainId(provider.chainId));
        };
        provider.on("accountsChanged", handleAccountsChanged);
        provider.on("chainChanged", handleChainChanged);
        provider.on("disconnect", handleDisconnect);
        provider.on("session_delete", handleDisconnect);
        provider.on("connect", handleConnect);

        if (provider.session && provider.accounts?.[0]) {
          setAddress(provider.accounts[0]);
          setChainId(parseChainId(provider.chainId));
        }
      })
      .catch(() => {
        // Provider initialisation is retried when the user clicks connect.
      });

    return () => {
      active = false;
      if (attached) {
        attached.off("accountsChanged", handleAccountsChanged);
        attached.off("chainChanged", handleChainChanged);
        attached.off("disconnect", handleDisconnect);
        attached.off("session_delete", handleDisconnect);
        if (handleConnect) attached.off("connect", handleConnect);
      }
    };
  }, [projectId]);

  const connect = useCallback(async () => {
    if (!projectId) {
      setError("WalletConnect is not configured.");
      return;
    }
    setError(null);
    setConnecting(true);
    try {
      const provider = await loadProvider(projectId);
      if (!provider.session) {
        await provider.connect();
      }
      const account = provider.accounts?.[0];
      if (!account) throw new Error("No wallet account was returned.");
      setAddress(account);
      setChainId(parseChainId(provider.chainId));
    } catch (err) {
      setError(walletErrorMessage(err));
    } finally {
      setConnecting(false);
    }
  }, [projectId]);

  const disconnect = useCallback(async () => {
    setError(null);
    try {
      if (projectId && providerCache?.projectId === projectId) {
        const provider = await providerCache.promise;
        if (provider.session) await provider.disconnect();
      }
    } catch {
      // Ignore disconnect failures; local state is still cleared.
    }
    setAddress(null);
    setChainId(null);
  }, [projectId]);

  const switchToBsc = useCallback(async () => {
    if (!projectId) throw new Error("WalletConnect is not configured.");
    const provider = await loadProvider(projectId);
    if (parseChainId(provider.chainId) === BSC_CHAIN_ID) {
      setChainId(BSC_CHAIN_ID);
      return;
    }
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
      } else {
        throw err;
      }
    }
    setChainId(BSC_CHAIN_ID);
  }, [projectId]);

  const sendTransaction = useCallback(
    async (tx: EvmTransactionRequest): Promise<string> => {
      if (!projectId) throw new Error("WalletConnect is not configured.");
      const provider = await loadProvider(projectId);
      const from = provider.accounts?.[0];
      if (!from) throw new Error("No wallet account is connected.");

      const request: Record<string, string> = { from, to: tx.to };
      if (tx.data) request.data = tx.data;
      if (tx.value !== undefined) request.value = `0x${tx.value.toString(16)}`;

      const hash = await provider.request<string>({
        method: "eth_sendTransaction",
        params: [request],
      });
      if (typeof hash !== "string" || !hash) {
        throw new Error("Wallet did not return a transaction hash.");
      }
      return hash;
    },
    [projectId],
  );

  return {
    isSupported: Boolean(projectId),
    address,
    chainId,
    connecting,
    error,
    clearError: () => setError(null),
    connect,
    disconnect,
    switchToBsc,
    sendTransaction,
  };
}
