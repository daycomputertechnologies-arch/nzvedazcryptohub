import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { Hero } from "@/components/home/Hero";

it("renders the hero message and CTAs", () => {
  render(<Hero />);
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Understand Crypto. Navigate Blockchain. Build the Future.");
  expect(screen.getByRole("link", { name: "Explore Markets" })).toHaveAttribute("href", "/markets");
  expect(screen.getByRole("link", { name: "Start Learning" })).toHaveAttribute("href", "/learn");
  expect(screen.getByRole("link", { name: /Explore the Ecosystem/i })).toHaveAttribute("href", "/ecosystem");
});
