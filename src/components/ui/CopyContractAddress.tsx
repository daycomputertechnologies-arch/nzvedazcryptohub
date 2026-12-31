"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export function CopyContractAddress({ address }: { address: string }) {
  const [copied, setCopied] = useState(false);
  const timeoutRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    return () => window.clearTimeout(timeoutRef.current);
  }, []);

  async function copyAddress() {
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(address);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = address;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }

    setCopied(true);
    window.clearTimeout(timeoutRef.current);
    timeoutRef.current = window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <span className="inline-flex max-w-full flex-wrap items-center gap-2">
      <code className="break-all font-mono text-xs text-text sm:text-sm">{address}</code>
      <button
        type="button"
        onClick={copyAddress}
        aria-label="Copy contract address"
        className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg border border-border bg-surface-2 px-3 text-xs font-medium text-text transition hover:border-brand-blue/50 hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
      >
        {copied ? (
          <Check aria-hidden="true" className="h-3.5 w-3.5 text-brand-teal" />
        ) : (
          <Copy aria-hidden="true" className="h-3.5 w-3.5" />
        )}
        {copied ? "Copied" : "Copy"}
      </button>
      <span role="status" aria-live="polite" className="sr-only">
        {copied ? "Contract address copied to clipboard." : ""}
      </span>
    </span>
  );
}
