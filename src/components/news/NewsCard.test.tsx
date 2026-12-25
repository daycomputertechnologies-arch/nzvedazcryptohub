import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { NewsCard } from "@/components/news/NewsCard";
import type { NewsItem } from "@/lib/news/types";

const item: NewsItem = {
  id: "https://example.com/story",
  title: "Bitcoin holds steady",
  link: "https://example.com/story",
  source: "Cointelegraph",
  publishedAt: "2026-12-23T11:35:00.000Z",
  excerpt: "A short summary of the story.",
  categories: ["Bitcoin & Ethereum", "Regulation"],
};

describe("NewsCard", () => {
  it("links to the original publisher and shows attribution and categories", () => {
    render(<NewsCard item={item} featured />);
    const link = screen.getByRole("link", { name: "Bitcoin holds steady" });
    expect(link).toHaveAttribute("href", "https://example.com/story");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link.getAttribute("rel")).toContain("noopener");
    expect(screen.getByText("Cointelegraph")).toBeInTheDocument();
    expect(screen.getByText("A short summary of the story.")).toBeInTheDocument();
    expect(screen.getByText("Bitcoin & Ethereum")).toBeInTheDocument();
    expect(screen.getByText("Regulation")).toBeInTheDocument();
    expect(document.querySelector("time")).toHaveAttribute("dateTime", item.publishedAt);
  });
});
