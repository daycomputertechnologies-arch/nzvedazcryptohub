import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BubblesTeaser } from "@/components/home/BubblesTeaser";
import { CalendarPreview } from "@/components/home/CalendarPreview";
import { NewsPreview } from "@/components/home/NewsPreview";

describe("homepage previews", () => {
  it("renders the news preview", () => {
    render(<NewsPreview />);
    expect(screen.getByRole("heading", { name: "Latest Crypto News" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Open news centre" })).toHaveAttribute("href", "/news");
    for (const topic of ["Bitcoin & Ethereum", "BNB", "DeFi & Web3", "Regulation"]) {
      expect(screen.getByText(topic)).toBeInTheDocument();
    }
  });

  it("renders the calendar preview", () => {
    render(<CalendarPreview />);
    expect(screen.getByRole("heading", { name: "Economic Calendar" })).toBeInTheDocument();
    expect(screen.getByText(/TradingView economic calendar/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Preview calendar" })).toHaveAttribute("href", "/calendar");
  });

  it("renders the bubbles teaser", () => {
    render(<BubblesTeaser />);
    expect(screen.getByRole("heading", { name: "Crypto Bubbles" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Open Crypto Bubbles" })).toHaveAttribute("href", "/bubbles");
  });
});
