import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AuthActionState } from "@/lib/auth/action-state";

const loginAction = vi.hoisted(() => vi.fn());
vi.mock("@/lib/auth/actions", () => ({ loginAction }));

import { LoginForm } from "./LoginForm";

const configuredGroups = { general: true, mentee: true };

function state(overrides: Partial<AuthActionState> = {}): AuthActionState {
  return { status: "error", group: "mentee", next: "/learn", ...overrides };
}

describe("LoginForm", () => {
  beforeEach(() => {
    loginAction.mockReset();
    loginAction.mockResolvedValue(
      state({ status: "success", code: "check-email", message: "Check your email." }),
    );
  });

  it("renders labeled fields, autocomplete, intents and group-safe links", () => {
    render(<LoginForm group="mentee" next="/learn" configuredGroups={configuredGroups} />);
    const email = screen.getByLabelText("Email");
    const password = screen.getByLabelText("Password");
    expect(email).toHaveAttribute("type", "email");
    expect(email).toHaveAttribute("autocomplete", "email");
    expect(password).toHaveAttribute("type", "password");
    expect(password).toHaveAttribute("autocomplete", "current-password");
    expect(screen.getByRole("button", { name: "Log in" })).toHaveAttribute("value", "password");
    expect(screen.getByRole("button", { name: "Email me a magic link" })).toHaveAttribute(
      "value",
      "magic-link",
    );
    expect(screen.getByRole("button", { name: "Resend verification email" })).toHaveAttribute(
      "value",
      "resend-verification",
    );
    expect(
      screen.getByText(
        "For paid Academy mentees. Use the email and full name from your enrolment.",
      ),
    ).toBeInTheDocument();
    const register = screen.getByRole("link", { name: "Create an account" });
    const href = new URL(register.getAttribute("href") ?? "", "https://nzvedaz.invalid");
    expect(href.pathname).toBe("/register");
    expect(href.searchParams.get("group")).toBe("mentee");
    expect(href.searchParams.get("next")).toBe("/learn");
    expect(screen.getByRole("link", { name: "Forgot password?" }).getAttribute("href")).toContain(
      "group=mentee",
    );
  });

  it("shows General without the Mentee enrollment note and defaults the toggle to General", () => {
    render(
      <LoginForm
        group="general"
        next="/dashboard"
        configuredGroups={configuredGroups}
        initialNotice={{ tone: "success", message: "Your password has been updated. Log in with your new password." }}
      />,
    );
    expect(screen.getByRole("link", { name: "General" })).toHaveAttribute("aria-current", "page");
    expect(
      screen.queryByText(
        "For paid Academy mentees. Use the email and full name from your enrolment.",
      ),
    ).toBeNull();
    expect(screen.getByRole("status")).toHaveTextContent(
      "Your password has been updated. Log in with your new password.",
    );
  });

  it("submits the selected intent through the same form", async () => {
    const user = userEvent.setup();
    const captured: { formData: FormData | null } = { formData: null };
    loginAction.mockImplementation(async (_prev: AuthActionState, formData: FormData) => {
      captured.formData = formData;
      return state({
        status: "success",
        code: "magic-link-sent",
        message: "If that account exists, a magic link is on its way.",
      });
    });
    render(<LoginForm group="mentee" next="/learn" configuredGroups={configuredGroups} />);
    await user.type(screen.getByLabelText("Email"), "ada@example.com");
    await user.click(screen.getByRole("button", { name: "Email me a magic link" }));
    expect(await screen.findByRole("status")).toHaveTextContent(
      "If that account exists, a magic link is on its way.",
    );
    expect(captured.formData).not.toBeNull();
    expect(captured.formData?.get("intent")).toBe("magic-link");
    expect(captured.formData?.get("group")).toBe("mentee");
    expect(captured.formData?.get("email")).toBe("ada@example.com");
  });

  it("renders field errors connected to their fields and action-state copy", async () => {
    const user = userEvent.setup();
    loginAction.mockResolvedValue(
      state({
        code: "invalid-credentials",
        message:
          "We could not log you in. Check your email and password. You can also request a magic link or reset your password.",
        fieldErrors: { email: "Enter a valid email address.", password: "Password must be 8 to 72 characters." },
      }),
    );
    render(<LoginForm group="mentee" next="/learn" configuredGroups={configuredGroups} />);
    await user.type(screen.getByLabelText("Email"), "ada@example.com");
    await user.type(screen.getByLabelText("Password"), "wrongpass");
    await user.click(screen.getByRole("button", { name: "Log in" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "We could not log you in. Check your email and password. You can also request a magic link or reset your password.",
    );
    expect(screen.getByLabelText("Email")).toHaveAttribute("aria-describedby", "login-email-error");
    expect(screen.getByLabelText("Password")).toHaveAttribute(
      "aria-describedby",
      "login-password-error",
    );
    expect(screen.getByText("Enter a valid email address.")).toBeInTheDocument();
  });

  it("shows unavailable guidance for the selected unconfigured group while the other remains reachable", () => {
    render(
      <LoginForm
        group="mentee"
        next="/learn"
        configuredGroups={{ general: true, mentee: false }}
      />,
    );
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Accounts are not available yet. Please try again shortly.",
    );
    expect(screen.getByRole("link", { name: "General" }).getAttribute("href")).toContain(
      "group=general",
    );
  });

  it("disables submit buttons only while the action is pending", async () => {
    const user = userEvent.setup();
    let resolveAction: ((value: AuthActionState) => void) | undefined;
    loginAction.mockImplementation(
      () =>
        new Promise<AuthActionState>((resolve) => {
          resolveAction = resolve;
        }),
    );
    render(<LoginForm group="mentee" next="/learn" configuredGroups={configuredGroups} />);
    await user.type(screen.getByLabelText("Email"), "ada@example.com");
    await user.click(screen.getByRole("button", { name: "Log in" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Working..." })).toBeDisabled());
    resolveAction?.(state({ status: "success", code: "check-email", message: "Check your email." }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Log in" })).toBeEnabled());
  });
});
