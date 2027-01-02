"use client";

import type EthereumProvider from "@walletconnect/ethereum-provider";
import { useCallback, useEffect, useState } from "react";
import {
  parseChainId,
  sendProviderTransaction,
  switchProviderToBsc,
  walletErrorMessage,
  type EvmTransactionRequest,
} from "@/lib/evm-provider";
import { BSC_CHAIN_ID } from "@/lib/orders/crypto-payment";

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
    await switchProviderToBsc(provider);
    setChainId(BSC_CHAIN_ID);
  }, [projectId]);

  const sendTransaction = useCallback(
    async (tx: EvmTransactionRequest): Promise<string> => {
      if (!projectId) throw new Error("WalletConnect is not configured.");
      const provider = await loadProvider(projectId);
      const from = provider.accounts?.[0];
      if (!from) throw new Error("No wallet account is connected.");
      return sendProviderTransaction(provider, from, tx);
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
