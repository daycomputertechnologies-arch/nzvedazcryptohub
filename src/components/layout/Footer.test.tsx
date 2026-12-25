import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Footer } from "@/components/layout/Footer";

describe("Footer", () => {
  it("renders contact, social links and disclaimer", () => {
    render(<Footer />);
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "enquiries@nzvedazcryptohub.io" })).toHaveAttribute("href", "mailto:enquiries@nzvedazcryptohub.io");
    const social = screen.getByRole("link", { name: /NZVEDAZ on YouTube/i });
    expect(social).toHaveAttribute("href", "https://youtube.com/@nzvedazcryptohub");
    expect(social).toHaveAttribute("target", "_blank");
    expect(social.getAttribute("rel")).toContain("noopener");
    expect(screen.getByText(/not financial advice/i)).toBeInTheDocument();
    expect(screen.getByText(/Data by CoinGecko/i)).toBeInTheDocument();
  });
});
