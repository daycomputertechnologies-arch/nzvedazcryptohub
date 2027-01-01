"use client";

import { useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import type { CryptoPaymentMethod } from "@/lib/orders/payment";
import { WalletConnectPayment } from "./WalletConnectPayment";

type CryptoPaymentDisplayProps = {
  address: string;
  paymentMethod: CryptoPaymentMethod;
  amountUsd: number;
  walletConnectProjectId?: string;
  onTransactionHash?: (hash: string) => void;
};

function networkLabelFor(method: CryptoPaymentMethod): string {
  return method === "crypto_usdt" ? "Solana (SPL)" : "BNB Smart Chain (BEP-20)";
}

export function CryptoPaymentDisplay({
  address,
  paymentMethod,
  amountUsd,
  walletConnectProjectId,
  onTransactionHash,
}: CryptoPaymentDisplayProps) {
  const [copied, setCopied] = useState(false);
  const copiedTimer = useRef<number | null>(null);

  const networkLabel = networkLabelFor(paymentMethod);
  const assetLabel =
    paymentMethod === "crypto_usdt" || paymentMethod === "crypto_usdt_bnb"
      ? `${amountUsd.toFixed(2)} USDT`
      : `the USD equivalent of $${amountUsd.toFixed(2)} in BNB`;
  const shortAsset =
    paymentMethod === "crypto_usdt" || paymentMethod === "crypto_usdt_bnb" ? "USDT" : "BNB";
  const isEvmMethod = paymentMethod !== "crypto_usdt";

  const copyAddress = async (value: string) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(value);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = value;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
      setCopied(true);
      if (copiedTimer.current) window.clearTimeout(copiedTimer.current);
      copiedTimer.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="mt-2 rounded-xl border border-border bg-bg p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-brand-teal">
          Crypto payment
        </p>
        <span className="rounded-full border border-border bg-surface-2 px-2.5 py-0.5 text-[11px] font-medium text-text-secondary">
          {networkLabel}
        </span>
      </div>
      <p className="mt-2 text-sm text-text">
        Send <strong>{assetLabel}</strong> on {networkLabel} to:
      </p>

      <div className="mt-3 grid items-start gap-4 sm:grid-cols-[minmax(0,1fr)_180px]">
        <div>
          <div className="relative rounded-lg border border-border bg-surface-2 p-3 pr-12">
            <p className="break-all font-mono text-xs text-text">{address}</p>
            <button
              type="button"
              onClick={() => copyAddress(address)}
              aria-label="Copy crypto wallet address"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md border border-border bg-bg p-1.5 text-text-muted transition-colors hover:text-brand-blue"
            >
              {copied ? (
                <Check className="h-4 w-4 text-emerald-300" aria-hidden="true" />
              ) : (
                <Copy className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
          {copied && (
            <p className="mt-2 text-xs font-medium text-emerald-300" role="status">
              Wallet address copied ✓
            </p>
          )}
          <p className="mt-3 text-xs text-text-muted">
            Scan the QR code with a wallet app, or copy the address above and send only {shortAsset}{" "}
            on {networkLabel}. After the transfer confirms, continue below and enter your
            transaction hash.
          </p>
        </div>

        <div className="flex flex-col items-center">
          <div className="rounded-xl bg-white p-2.5" data-testid="crypto-address-qr">
            <QRCodeSVG
              value={address}
              size={160}
              level="M"
              bgColor="#ffffff"
              fgColor="#050914"
              marginSize={2}
              title={`QR code for payment address ${address}`}
            />
          </div>
          <p className="mt-2 text-xs font-medium text-text-secondary">Scan to pay</p>
        </div>
      </div>

      {isEvmMethod && onTransactionHash && (
        <WalletConnectPayment
          key={paymentMethod}
          paymentMethod={paymentMethod}
          receivingAddress={address}
          amountUsd={amountUsd}
          projectId={walletConnectProjectId}
          onTransactionHash={onTransactionHash}
        />
      )}
    </div>
  );
}
