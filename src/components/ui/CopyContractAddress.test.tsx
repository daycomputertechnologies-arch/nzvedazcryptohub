import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CopyContractAddress } from "./CopyContractAddress";

const address = "0xfB69e2d3d673A8DB9Fa74ffc036A8Cf641255769";

describe("CopyContractAddress", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("copies the contract address to the clipboard", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });

    render(<CopyContractAddress address={address} />);
    await user.click(screen.getByRole("button", { name: "Copy contract address" }));

    expect(writeText).toHaveBeenCalledWith(address);
    expect(screen.getByRole("button", { name: "Copy contract address" })).toHaveTextContent(
      "Copied",
    );
    expect(screen.getByRole("status")).toHaveTextContent(
      "Contract address copied to clipboard.",
    );
  });
});
