import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PlaceholderPage } from "@/components/ui/PlaceholderPage";

describe("PlaceholderPage", () => {
  it("renders title, description, phase and back link", () => {
    render(<PlaceholderPage title="Crypto Bubbles" description="Interactive market view." phase="a later phase" />);
    expect(screen.getByRole("heading", { level: 1, name: "Crypto Bubbles" })).toBeInTheDocument();
    expect(screen.getByText("Interactive market view.")).toBeInTheDocument();
    expect(screen.getByText(/a later phase/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to homepage" })).toHaveAttribute("href", "/");
  });
});
