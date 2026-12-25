"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

const BASE_CONFIG = {
  colorTheme: "dark",
  isTransparent: true,
  width: "100%",
  locale: "en",
  importanceFilter: "-1,0,1",
  countryFilter: "us,eu,gb,jp,cn,ca,au,ch,de,in,za",
};

const DEFAULT_HEIGHT = 720;

export function TradingViewEvents({
  className,
  height = DEFAULT_HEIGHT,
}: {
  className?: string;
  height?: number;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const widget = document.createElement("div");
    widget.className = "tradingview-widget-container__widget h-full w-full";

    const script = document.createElement("script");
    script.src = "https://s3.tradingview.com/external-embedding/embed-widget-events.js";
    script.type = "text/javascript";
    script.async = true;
    script.textContent = JSON.stringify({
      ...BASE_CONFIG,
      height,
    });

    container.appendChild(widget);
    container.appendChild(script);

    return () => {
      container.replaceChildren();
    };
  }, [height]);

  return (
    <div
      ref={containerRef}
      style={{ height }}
      className={cn("tradingview-widget-container w-full overflow-hidden", className)}
    />
  );
}
