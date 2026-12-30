import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AuthActionState } from "@/lib/auth/action-state";

const requestPasswordResetAction = vi.hoisted(() => vi.fn());
vi.mock("@/lib/auth/actions", () => ({ requestPasswordResetAction }));

import { ForgotPasswordForm } from "./ForgotPasswordForm";

const configuredGroups = { general: true, mentee: true };

describe("ForgotPasswordForm", () => {
  beforeEach(() => {
    requestPasswordResetAction.mockReset();
    requestPasswordResetAction.mockResolvedValue({
      status: "success",
      group: "mentee",
      next: "/learn",
      code: "reset-email-sent",
      message: "If that account exists, a reset link is on its way.",
    } satisfies AuthActionState);
  });

  it("confirms neutrally and keeps the selected group on the login link", async () => {
    const user = userEvent.setup();
    const captured: { formData: FormData | null } = { formData: null };
    requestPasswordResetAction.mockImplementation(
      async (_prev: AuthActionState, formData: FormData) => {
        captured.formData = formData;
        return {
          status: "success",
          group: "mentee",
          next: "/learn",
          code: "reset-email-sent",
          message: "If that account exists, a reset link is on its way.",
        } satisfies AuthActionState;
      },
    );
    render(<ForgotPasswordForm group="mentee" next="/learn" configuredGroups={configuredGroups} />);

    await user.type(screen.getByLabelText("Email"), "ada@example.com");
    await user.click(screen.getByRole("button", { name: "Send reset link" }));

    expect(await screen.findByRole("status")).toHaveTextContent(
      "If that account exists, a reset link is on its way.",
    );
    expect(captured.formData?.get("group")).toBe("mentee");
    expect(captured.formData?.get("email")).toBe("ada@example.com");
    const loginHref = screen.getByRole("link", { name: "Back to log in" }).getAttribute("href");
    expect(loginHref).toContain("group=mentee");
    expect(loginHref).toContain("next=%2Flearn");
  });

  it("connects invalid-email errors to the email field", async () => {
    const user = userEvent.setup();
    requestPasswordResetAction.mockResolvedValue({
      status: "error",
      group: "general",
      next: "/dashboard",
      code: "invalid-input",
      message: "Check the highlighted fields.",
      fieldErrors: { email: "Enter a valid email address." },
    } satisfies AuthActionState);
    render(<ForgotPasswordForm group="general" next="/dashboard" configuredGroups={configuredGroups} />);
    await user.type(screen.getByLabelText("Email"), "a@b");
    await user.click(screen.getByRole("button", { name: "Send reset link" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Check the highlighted fields.");
    expect(screen.getByLabelText("Email")).toHaveAttribute("aria-describedby", "forgot-email-error");
  });
});
