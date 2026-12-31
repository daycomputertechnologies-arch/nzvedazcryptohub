"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const MIN_DISPLAY_MS = 900;
const FADE_MS = 450;
const FAILSAFE_MS = 6000;

function waitForWindowLoad(): Promise<void> {
  if (typeof document === "undefined" || document.readyState === "complete") {
    return Promise.resolve();
  }

  return new Promise((resolve) => {
    window.addEventListener("load", () => resolve(), { once: true });
  });
}

export function StartupLoader() {
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    let cancelled = false;
    let revealed = false;
    let hideTimer: number | undefined;
    let fadeTimer: number | undefined;

    const reveal = () => {
      if (cancelled || revealed) return;
      revealed = true;
      window.clearTimeout(hideTimer);
      window.clearTimeout(failsafeTimer);
      setReady(true);
      fadeTimer = window.setTimeout(() => {
        if (!cancelled) setVisible(false);
      }, FADE_MS);
    };

    const startedAt = Date.now();
    const fontsReady = document.fonts?.ready ?? Promise.resolve();

    Promise.all([waitForWindowLoad(), fontsReady])
      .catch(() => undefined)
      .then(() => {
        if (cancelled) return;
        const remaining = Math.max(0, MIN_DISPLAY_MS - (Date.now() - startedAt));
        hideTimer = window.setTimeout(reveal, remaining);
      });

    const failsafeTimer = window.setTimeout(reveal, FAILSAFE_MS);

    return () => {
      cancelled = true;
      window.clearTimeout(hideTimer);
      window.clearTimeout(fadeTimer);
      window.clearTimeout(failsafeTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      className="startup-loader"
      data-ready={ready ? "true" : "false"}
      data-startup-loader=""
      role="status"
      aria-live="polite"
      aria-label="Loading NZVEDAZ Crypto Hub and Academy"
      aria-hidden={ready ? true : undefined}
    >
      <div className="startup-loader-stage">
        <div className="startup-loader-glow" aria-hidden="true" />
        <div className="startup-loader-coin" aria-hidden="true">
          <Image
            src="/brand/bft.png"
            alt=""
            width={156}
            height={156}
            priority
            draggable={false}
          />
        </div>
      </div>
      <p className="startup-loader-title">NZVEDAZ CRYPTO HUB &amp; ACADEMY</p>
      <p className="startup-loader-status">Loading…</p>
    </div>
  );
}
