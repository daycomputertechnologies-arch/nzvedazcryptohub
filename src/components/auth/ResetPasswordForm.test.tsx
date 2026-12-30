import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AuthActionState } from "@/lib/auth/action-state";

const updatePasswordAction = vi.hoisted(() => vi.fn());
vi.mock("@/lib/auth/actions", () => ({ updatePasswordAction }));

import { ResetPasswordForm } from "./ResetPasswordForm";

const configuredGroups = { general: true, mentee: true };

describe("ResetPasswordForm", () => {
  beforeEach(() => {
    updatePasswordAction.mockReset();
  });

  it("renders new-password fields with correct autocomplete when recovery is valid", () => {
    render(
      <ResetPasswordForm
        group="mentee"
        next="/learn"
        configuredGroups={configuredGroups}
        recoveryValid
      />,
    );
    expect(screen.getByLabelText("New password")).toHaveAttribute("autocomplete", "new-password");
    expect(screen.getByLabelText("Confirm new password")).toHaveAttribute(
      "autocomplete",
      "new-password",
    );
    expect(screen.queryByRole("alert")).toBeNull();
    const forgotHref = screen.getByRole("link", { name: "Need a new reset link?" }).getAttribute(
      "href",
    );
    expect(forgotHref).toContain("group=mentee");
  });

  it("shows group-safe recovery guidance without a password form when recovery proof is missing", () => {
    render(
      <ResetPasswordForm
        group="general"
        next="/dashboard"
        configuredGroups={configuredGroups}
        recoveryValid={false}
      />,
    );
    expect(
      screen.getByRole("heading", { name: "Reset link expired or invalid" }),
    ).toBeInTheDocument();
    expect(screen.queryByLabelText("New password")).toBeNull();
    expect(screen.queryByRole("button", { name: /Update password/ })).toBeNull();
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Your recovery link is invalid or expired. Request a new one.",
    );
    const forgot = screen.getByRole("link", { name: "Request a new reset link" }).getAttribute("href");
    const login = screen.getByRole("link", { name: "Back to log in" }).getAttribute("href");
    expect(forgot).toContain("/forgot-password?group=general");
    expect(login).toContain("/login?group=general");
  });

  it("switches to recovery guidance when the action reports an invalid recovery", async () => {
    const user = userEvent.setup();
    updatePasswordAction.mockResolvedValue({
      status: "error",
      group: "mentee",
      next: "/learn",
      code: "invalid-recovery",
      message: "Your recovery link is invalid or expired. Request a new one.",
    } satisfies AuthActionState);
    render(
      <ResetPasswordForm
        group="mentee"
        next="/learn"
        configuredGroups={configuredGroups}
        recoveryValid
      />,
    );
    await user.type(screen.getByLabelText("New password"), "newsecret123");
    await user.type(screen.getByLabelText("Confirm new password"), "newsecret123");
    await user.click(screen.getByRole("button", { name: "Update password" }));
    expect(
      await screen.findByRole("heading", { name: "Reset link expired or invalid" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Request a new reset link" }).getAttribute("href")).toContain(
      "/forgot-password?group=mentee",
    );
    expect(screen.queryByRole("button", { name: /Log out/ })).toBeNull();
  });
});
