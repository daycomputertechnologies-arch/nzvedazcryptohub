import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Sparkline } from "@/components/market/Sparkline";

describe("Sparkline", () => {
  it("renders a polyline for two or more points", () => {
    const { container } = render(<Sparkline values={[1, 3, 2, 5]} label="7 day price trend" />);
    const svg = container.querySelector("svg");
    expect(svg).not.toBeNull();
    expect(svg).toHaveAttribute("role", "img");
    expect(svg).toHaveAttribute("aria-label", "7 day price trend");
    expect(container.querySelector("polyline")?.getAttribute("points")?.split(" ")).toHaveLength(4);
  });

  it("renders nothing without enough points", () => {
    const { container } = render(<Sparkline values={[1]} />);
    expect(container.querySelector("svg")).toBeNull();
    const empty = render(<Sparkline values={undefined} />);
    expect(empty.container.querySelector("svg")).toBeNull();
  });

  it("is decorative when no label is given", () => {
    const { container } = render(<Sparkline values={[1, 2]} />);
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });
});
