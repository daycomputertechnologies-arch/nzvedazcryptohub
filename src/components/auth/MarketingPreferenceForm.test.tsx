import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { MarketingActionState } from "@/lib/auth/action-state";

const updateMarketingPreferenceAction = vi.hoisted(() => vi.fn());
vi.mock("@/lib/auth/actions", () => ({ updateMarketingPreferenceAction }));

import { MarketingPreferenceForm } from "./MarketingPreferenceForm";

describe("MarketingPreferenceForm", () => {
  beforeEach(() => {
    updateMarketingPreferenceAction.mockReset();
    updateMarketingPreferenceAction.mockResolvedValue({
      status: "success",
      message: "Preference saved.",
      marketingOptIn: true,
    } satisfies MarketingActionState);
  });

  it("checks the checkbox from the server-provided preference and describes it as optional", () => {
    render(<MarketingPreferenceForm defaultChecked />);
    const checkbox = screen.getByRole("checkbox", {
      name: /Send me optional crypto education updates and offers/,
    });
    expect(checkbox).toBeChecked();
    expect(screen.getByText(/Optional\. Choose whether your verified General account/)).toBeInTheDocument();
    expect(checkbox).toHaveAttribute("aria-describedby", "marketing-description");
  });

  it("submits an explicit opt-out and reflects the saved preference", async () => {
    const user = userEvent.setup();
    const captured: { formData: FormData | null } = { formData: null };
    updateMarketingPreferenceAction.mockImplementation(
      async (_prev: MarketingActionState, formData: FormData) => {
        captured.formData = formData;
        return { status: "success", message: "Preference saved.", marketingOptIn: false };
      },
    );
    render(<MarketingPreferenceForm defaultChecked />);
    const checkbox = screen.getByRole("checkbox", {
      name: /Send me optional crypto education updates and offers/,
    });
    await user.click(checkbox);
    expect(checkbox).not.toBeChecked();
    await user.click(screen.getByRole("button", { name: "Save preference" }));

    expect(await screen.findByRole("status")).toHaveTextContent("Preference saved.");
    expect(captured.formData?.get("marketingOptIn")).toBeNull();
    expect(
      screen.getByRole("checkbox", {
        name: /Send me optional crypto education updates and offers/,
      }),
    ).not.toBeChecked();
  });

  it("renders one error region for a failed save", async () => {
    const user = userEvent.setup();
    updateMarketingPreferenceAction.mockResolvedValue({
      status: "error",
      message: "Could not save your preference. Try again.",
    } satisfies MarketingActionState);
    render(<MarketingPreferenceForm defaultChecked={false} />);
    await user.click(screen.getByRole("button", { name: "Save preference" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Could not save your preference. Try again.",
    );
    expect(screen.getAllByRole("alert")).toHaveLength(1);
  });

  it("disables duplicate submission while saving", async () => {
    const user = userEvent.setup();
    let resolveAction: ((value: MarketingActionState) => void) | undefined;
    updateMarketingPreferenceAction.mockImplementation(
      () =>
        new Promise<MarketingActionState>((resolve) => {
          resolveAction = resolve;
        }),
    );
    render(<MarketingPreferenceForm defaultChecked />);
    await user.click(screen.getByRole("button", { name: "Save preference" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Saving..." })).toBeDisabled());
    resolveAction?.({ status: "success", message: "Preference saved.", marketingOptIn: true });
    await waitFor(() => expect(screen.getByRole("button", { name: "Save preference" })).toBeEnabled());
  });
});
