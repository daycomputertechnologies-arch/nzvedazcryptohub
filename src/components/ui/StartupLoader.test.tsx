import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { StartupLoader } from "./StartupLoader";

describe("StartupLoader", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders the BFT startup loader as a status region", () => {
    const { container } = render(<StartupLoader />);

    expect(
      screen.getByRole("status", { name: "Loading NZVEDAZ Crypto Hub and Academy" }),
    ).toBeInTheDocument();
    expect(container.querySelector(".startup-loader-coin")).toBeInTheDocument();
    const image = container.querySelector(".startup-loader-coin img");
    expect(image?.getAttribute("src")).toContain("bft.png");
  });

  it("marks the loader ready and removes it after the minimum display time", async () => {
    vi.useFakeTimers();
    const { container } = render(<StartupLoader />);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(900);
    });
    expect(container.querySelector(".startup-loader")).toHaveAttribute("data-ready", "true");

    await act(async () => {
      await vi.advanceTimersByTimeAsync(450);
    });
    expect(container.querySelector(".startup-loader")).toBeNull();
  });
});
