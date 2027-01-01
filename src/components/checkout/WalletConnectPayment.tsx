"use client";

import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Loader2, Wallet } from "lucide-react";
import { useWalletConnect, walletErrorMessage } from "@/lib/walletconnect";
import {
  BSC_CHAIN_ID,
  BSC_EXPLORER_URL,
  BSC_USDT_CONTRACT,
  buildErc20TransferData,
  formatBnbAmount,
  shortenAddress,
  usdToBnbWei,
  usdToUsdtUnits,
  type EvmCryptoPaymentMethod,
} from "@/lib/orders/crypto-payment";

type WalletConnectPaymentProps = {
  paymentMethod: EvmCryptoPaymentMethod;
  receivingAddress: string;
  amountUsd: number;
  projectId: string | undefined;
  onTransactionHash: (hash: string) => void;
};

class PaymentFlowError extends Error {}

type BnbPriceState =
  | { status: "loading" }
  | { status: "ready"; usd: number }
  | { status: "error" };

export function WalletConnectPayment({
  paymentMethod,
  receivingAddress,
  amountUsd,
  projectId,
  onTransactionHash,
}: WalletConnectPaymentProps) {
  const {
    address,
    chainId,
    connecting,
    error,
    clearError,
    connect,
    disconnect,
    switchToBsc,
    sendTransaction,
  } = useWalletConnect(projectId);
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState<string | null>(null);
  const [result, setResult] = useState<{ key: string; hash: string } | null>(null);
  const [bnbPrice, setBnbPrice] = useState<BnbPriceState>({ status: "loading" });

  const needsBnbPrice = paymentMethod === "crypto_bnb";
  const paymentKey = `${paymentMethod}:${receivingAddress}:${amountUsd.toFixed(2)}`;
  const paidHash = result?.key === paymentKey ? result.hash : null;

  useEffect(() => {
    if (!needsBnbPrice) return;
    let active = true;
    fetch("/api/crypto/bnb-price", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Price fetch failed");
        return (await response.json()) as { usd?: number };
      })
      .then((data) => {
        if (!active) return;
        if (typeof data.usd !== "number" || !Number.isFinite(data.usd) || data.usd <= 0) {
          setBnbPrice({ status: "error" });
          return;
        }
        setBnbPrice({ status: "ready", usd: data.usd });
      })
      .catch(() => {
        if (active) setBnbPrice({ status: "error" });
      });
    return () => {
      active = false;
    };
  }, [needsBnbPrice]);

  const bnbWei = useMemo(() => {
    if (!needsBnbPrice) return null;
    if (bnbPrice.status !== "ready") return null;
    try {
      return usdToBnbWei(amountUsd, bnbPrice.usd);
    } catch {
      return null;
    }
  }, [needsBnbPrice, bnbPrice, amountUsd]);

  if (!projectId) {
    return (
      <div className="mt-4 border-t border-border pt-4">
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-brand-teal">
          Connect wallet
        </p>
        <p className="mt-2 text-xs text-text-muted">
          Wallet connection is currently unavailable. Scan the QR code or copy the address above
          to pay from any wallet app.
        </p>
      </div>
    );
  }

  const isOnBsc = chainId === BSC_CHAIN_ID;
  const bnbDisplay = bnbWei !== null ? formatBnbAmount(bnbWei) : null;

  const handleConnect = async () => {
    setPayError(null);
    await connect();
  };

  const handlePay = async () => {
    setPayError(null);
    setPaying(true);
    try {
      if (!address) throw new PaymentFlowError("Connect a wallet first.");
      if (needsBnbPrice && bnbWei === null) {
        throw new PaymentFlowError(
          "BNB price is unavailable right now. Pay by scanning the QR code instead.",
        );
      }

      if (chainId !== BSC_CHAIN_ID) {
        await switchToBsc();
      }

      let hash: string;
      if (paymentMethod === "crypto_usdt_bnb") {
        const units = usdToUsdtUnits(amountUsd);
        hash = await sendTransaction({
          to: BSC_USDT_CONTRACT,
          data: buildErc20TransferData(receivingAddress, units),
        });
      } else {
        hash = await sendTransaction({
          to: receivingAddress,
          value: bnbWei as bigint,
        });
      }

      setResult({ key: paymentKey, hash });
      onTransactionHash(hash);
    } catch (err) {
      setPayError(err instanceof PaymentFlowError ? err.message : walletErrorMessage(err));
    } finally {
      setPaying(false);
    }
  };

  return (
    <div className="mt-4 border-t border-border pt-4">
      <p className="text-xs font-medium uppercase tracking-[0.14em] text-brand-teal">
        Connect wallet (WalletConnect)
      </p>

      {!address ? (
        <div className="mt-2 space-y-2">
          <button
            type="button"
            onClick={handleConnect}
            disabled={connecting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-border bg-surface-2 px-4 py-3 text-sm font-medium text-text transition-colors hover:border-brand-blue/50 hover:bg-surface disabled:opacity-60 sm:w-auto"
          >
            {connecting ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Wallet className="h-4 w-4" aria-hidden="true" />
            )}
            {connecting ? "Connecting..." : "Connect wallet"}
          </button>
          <p className="text-xs text-text-muted">
            Open WalletConnect to pay directly from a wallet on BNB Smart Chain. Prefer not to
            connect? Scan the QR code or copy the address above.
          </p>
          {error && (
            <p className="text-xs text-red-400" role="alert">
              {error}
            </p>
          )}
        </div>
      ) : (
        <div className="mt-3 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-surface-2 p-3">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-teal/20 text-brand-teal">
                <Wallet className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-medium text-text">Connected wallet</p>
                <p className="font-mono text-xs text-text-muted" title={address}>
                  {shortenAddress(address)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                clearError();
                setPayError(null);
                void disconnect();
              }}
              className="rounded-md border border-border bg-bg px-2.5 py-1.5 text-xs text-text-muted transition-colors hover:text-text"
            >
              Disconnect
            </button>
          </div>

          {!isOnBsc && (
            <p className="text-xs text-yellow-300">
              Your wallet is on a different network. You will be asked to switch to BNB Smart Chain
              when you pay.
            </p>
          )}

          {paidHash ? (
            <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3">
              <p className="flex items-center gap-2 text-sm font-medium text-emerald-300">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                Transaction submitted
              </p>
              <p className="mt-2 break-all font-mono text-xs text-text">{paidHash}</p>
              <p className="mt-2 text-xs text-text-muted">
                Transaction hash was added to your order form.{" "}
                <a
                  href={`${BSC_EXPLORER_URL}/tx/${paidHash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-brand-blue hover:underline"
                >
                  View on BscScan
                </a>
              </p>
            </div>
          ) : (
            <button
              type="button"
              onClick={handlePay}
              disabled={paying || (needsBnbPrice && bnbWei === null)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-brand-blue to-brand-teal px-4 py-3 text-sm font-medium text-bg transition-opacity disabled:opacity-60 sm:w-auto"
            >
              {paying && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              {paying
                ? "Confirm in your wallet..."
                : paymentMethod === "crypto_usdt_bnb"
                  ? `Pay ${amountUsd.toFixed(2)} USDT`
                  : bnbDisplay
                    ? `Pay ${bnbDisplay} BNB`
                    : bnbPrice.status === "loading"
                      ? "Loading BNB price..."
                      : "BNB price unavailable"}
            </button>
          )}

          {needsBnbPrice && bnbPrice.status === "error" && !paidHash && (
            <p className="text-xs text-yellow-300">
              Live BNB price could not be loaded. Scan the QR code or copy the address above to pay
              from your wallet.
            </p>
          )}
          {needsBnbPrice && bnbDisplay && !paidHash && (
            <p className="text-xs text-text-muted">
              ≈ ${amountUsd.toFixed(2)} USD in BNB. The exact BNB amount is calculated at the
              current rate and rounded up.
            </p>
          )}

          {payError && (
            <p className="text-xs text-red-400" role="alert">
              {payError}
            </p>
          )}
          {error && !payError && (
            <p className="text-xs text-red-400" role="alert">
              {error}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
