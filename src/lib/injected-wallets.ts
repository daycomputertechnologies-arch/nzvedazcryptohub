"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  parseChainId,
  sendProviderTransaction,
  switchProviderToBsc,
  walletErrorMessage,
  type EvmRequestProvider,
  type EvmTransactionRequest,
} from "@/lib/evm-provider";
import { BSC_CHAIN_ID } from "@/lib/orders/crypto-payment";

type WalletEvent = (...args: unknown[]) => void;

export type InjectedProvider = EvmRequestProvider & {
  on?(event: string, listener: WalletEvent): void;
  removeListener?(event: string, listener: WalletEvent): void;
  providers?: unknown[];
  isMetaMask?: boolean;
  isRabby?: boolean;
  isTrust?: boolean;
  isTrustWallet?: boolean;
  isCoinbaseWallet?: boolean;
  isPhantom?: boolean;
  isOkxWallet?: boolean;
  isBraveWallet?: boolean;
};

export type DetectedWallet = {
  id: string;
  name: string;
  icon?: string;
  provider: InjectedProvider;
};

type Eip6963ProviderInfo = {
  uuid?: string;
  name?: string;
  icon?: string;
  rdns?: string;
};

type Eip6963ProviderDetail = {
  info?: Eip6963ProviderInfo;
  provider?: unknown;
};

function isInjectedProvider(value: unknown): value is InjectedProvider {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as { request?: unknown }).request === "function"
  );
}

function legacyWalletName(provider: InjectedProvider): string {
  if (provider.isRabby) return "Rabby";
  if (provider.isTrust || provider.isTrustWallet) return "Trust Wallet";
  if (provider.isCoinbaseWallet) return "Coinbase Wallet";
  if (provider.isPhantom) return "Phantom";
  if (provider.isOkxWallet) return "OKX Wallet";
  if (provider.isBraveWallet) return "Brave Wallet";
  if (provider.isMetaMask) return "MetaMask";
  return "Browser wallet";
}

function getLegacyInjectedWallets(): DetectedWallet[] {
  if (typeof window === "undefined") return [];
  const ethereum = (window as Window & { ethereum?: unknown }).ethereum;
  if (!isInjectedProvider(ethereum)) return [];

  const candidates = Array.isArray(ethereum.providers) ? ethereum.providers : [ethereum];
  const seen = new Set<InjectedProvider>();
  const wallets: DetectedWallet[] = [];

  for (const candidate of candidates) {
    if (!isInjectedProvider(candidate) || seen.has(candidate)) continue;
    seen.add(candidate);
    const name = legacyWalletName(candidate);
    wallets.push({
      id: `legacy-${name.toLowerCase().replace(/\s+/g, "-")}-${wallets.length}`,
      name,
      provider: candidate,
    });
  }

  return wallets;
}

export function useInjectedWallets(): DetectedWallet[] {
  const [wallets, setWallets] = useState<DetectedWallet[]>([]);

  useEffect(() => {
    const announced = new Map<string, DetectedWallet>();
    const legacyWallets = getLegacyInjectedWallets();

    const publish = () => {
      const announcedWallets = Array.from(announced.values());
      const announcedProviders = new Set(announcedWallets.map((wallet) => wallet.provider));
      const announcedNames = new Set(announcedWallets.map((wallet) => wallet.name.toLowerCase()));
      const extras = legacyWallets.filter(
        (wallet) =>
          !announcedProviders.has(wallet.provider) && !announcedNames.has(wallet.name.toLowerCase()),
      );
      setWallets([...announcedWallets, ...extras]);
    };

    const handleAnnouncement = (event: Event) => {
      const detail = (event as CustomEvent<Eip6963ProviderDetail | undefined>).detail;
      if (!detail || !isInjectedProvider(detail.provider)) return;
      const info = detail.info;
      const name = typeof info?.name === "string" ? info.name.trim() : "";
      if (!name) return;

      const id = info?.rdns?.trim() || info?.uuid?.trim() || name;
      if (announced.has(id)) return;

      announced.set(id, {
        id,
        name,
        icon: typeof info?.icon === "string" && info.icon ? info.icon : undefined,
        provider: detail.provider,
      });
      publish();
    };

    if (legacyWallets.length > 0) publish();
    window.addEventListener("eip6963:announceProvider", handleAnnouncement);
    window.dispatchEvent(new Event("eip6963:requestProvider"));

    return () => {
      window.removeEventListener("eip6963:announceProvider", handleAnnouncement);
    };
  }, []);

  return wallets;
}

type ListenerRecord = {
  provider: InjectedProvider;
  handleAccountsChanged: WalletEvent;
  handleChainChanged: WalletEvent;
  handleDisconnect: WalletEvent;
};

export function useInjectedWallet() {
  const [wallet, setWallet] = useState<DetectedWallet | null>(null);
  const [address, setAddress] = useState<string | null>(null);
  const [chainId, setChainId] = useState<number | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const providerRef = useRef<InjectedProvider | null>(null);
  const listenersRef = useRef<ListenerRecord | null>(null);

  const detach = useCallback(() => {
    const record = listenersRef.current;
    if (!record) return;
    record.provider.removeListener?.("accountsChanged", record.handleAccountsChanged);
    record.provider.removeListener?.("chainChanged", record.handleChainChanged);
    record.provider.removeListener?.("disconnect", record.handleDisconnect);
    listenersRef.current = null;
  }, []);

  useEffect(() => () => detach(), [detach]);

  const attach = useCallback(
    (provider: InjectedProvider) => {
      detach();

      const handleAccountsChanged = (accounts: unknown) => {
        const next =
          Array.isArray(accounts) && typeof accounts[0] === "string" && accounts[0]
            ? accounts[0]
            : null;
        setAddress(next);
        if (!next) {
          setWallet(null);
          setChainId(null);
        }
      };

      const handleChainChanged = (value: unknown) => {
        setChainId(parseChainId(value));
      };

      const handleDisconnect = () => {
        providerRef.current = null;
        setWallet(null);
        setAddress(null);
        setChainId(null);
      };

      provider.on?.("accountsChanged", handleAccountsChanged);
      provider.on?.("chainChanged", handleChainChanged);
      provider.on?.("disconnect", handleDisconnect);
      listenersRef.current = {
        provider,
        handleAccountsChanged,
        handleChainChanged,
        handleDisconnect,
      };
    },
    [detach],
  );

  const connect = useCallback(
    async (nextWallet: DetectedWallet): Promise<boolean> => {
      setError(null);
      setConnecting(true);
      try {
        const accounts = await nextWallet.provider.request<unknown>({
          method: "eth_requestAccounts",
        });
        const account =
          Array.isArray(accounts) && typeof accounts[0] === "string" && accounts[0]
            ? accounts[0]
            : null;
        if (!account) throw new Error("No wallet account was returned.");

        let rawChain: unknown = nextWallet.provider.chainId ?? null;
        try {
          rawChain = await nextWallet.provider.request<unknown>({ method: "eth_chainId" });
        } catch {
          // Keep the provider's chainId property, if any.
        }

        providerRef.current = nextWallet.provider;
        attach(nextWallet.provider);
        setWallet(nextWallet);
        setAddress(account);
        setChainId(parseChainId(rawChain));
        return true;
      } catch (err) {
        setError(walletErrorMessage(err));
        return false;
      } finally {
        setConnecting(false);
      }
    },
    [attach],
  );

  const disconnect = useCallback(async () => {
    detach();
    providerRef.current = null;
    setError(null);
    setWallet(null);
    setAddress(null);
    setChainId(null);
  }, [detach]);

  const switchToBsc = useCallback(async () => {
    const provider = providerRef.current;
    if (!provider) throw new Error("No wallet account is connected.");
    await switchProviderToBsc(provider);
    setChainId(BSC_CHAIN_ID);
  }, []);

  const sendTransaction = useCallback(
    async (tx: EvmTransactionRequest): Promise<string> => {
      const provider = providerRef.current;
      if (!provider || !address) throw new Error("No wallet account is connected.");
      return sendProviderTransaction(provider, address, tx);
    },
    [address],
  );

  return {
    wallet,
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
