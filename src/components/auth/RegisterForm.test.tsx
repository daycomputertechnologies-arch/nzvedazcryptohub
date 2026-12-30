import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AuthActionState } from "@/lib/auth/action-state";

const registerAction = vi.hoisted(() => vi.fn());
vi.mock("@/lib/auth/actions", () => ({ registerAction }));

import { RegisterForm } from "./RegisterForm";

const configuredGroups = { general: true, mentee: true };
const menteeNote =
  "For paid Academy mentees. Use the email and full name from your enrolment.";

function state(overrides: Partial<AuthActionState> = {}): AuthActionState {
  return { status: "error", group: "mentee", next: "/learn", ...overrides };
}

describe("RegisterForm", () => {
  beforeEach(() => {
    registerAction.mockReset();
    registerAction.mockResolvedValue(
      state({
        status: "success",
        code: "check-email",
        message: "Check your email to verify your account.",
      }),
    );
  });

  it("shows General marketing opt-in and hides the Mentee note", async () => {
    const user = userEvent.setup();
    const captured: { formData: FormData | null } = { formData: null };
    registerAction.mockImplementation(async (_prev: AuthActionState, formData: FormData) => {
      captured.formData = formData;
      return state({
        status: "success",
        group: "general",
        code: "check-email",
        message: "Check your email to verify your account.",
      });
    });
    render(<RegisterForm group="general" next="/learn" configuredGroups={configuredGroups} />);

    expect(screen.queryByText(menteeNote)).toBeNull();
    const marketing = screen.getByRole("checkbox", {
      name: /Send me crypto education updates and offers/,
    });
    expect(marketing).not.toBeChecked();
    await user.type(screen.getByLabelText("Full name"), "Ada Lovelace");
    await user.type(screen.getByLabelText("Email"), "ada@example.com");
    await user.type(screen.getByLabelText("Password"), "secret123");
    await user.type(screen.getByLabelText("Confirm password"), "secret123");
    await user.click(marketing);
    await user.click(screen.getByRole("button", { name: "Create account" }));

    expect(await screen.findByRole("heading", { name: "Check your email" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Check your email to verify your account.");
    expect(captured.formData?.get("group")).toBe("general");
    expect(captured.formData?.get("marketingOptIn")).toBe("true");
    expect(captured.formData?.get("next")).toBe("/learn");
  });

  it("never shows or submits marketing opt-in for Mentee registration", async () => {
    const user = userEvent.setup();
    const captured: { formData: FormData | null } = { formData: null };
    registerAction.mockImplementation(async (_prev: AuthActionState, formData: FormData) => {
      captured.formData = formData;
      return state({
        status: "success",
        code: "check-email",
        message: "Check your email to verify your account.",
      });
    });
    render(<RegisterForm group="mentee" next="/learn" configuredGroups={configuredGroups} />);

    expect(screen.getByText(menteeNote)).toBeInTheDocument();
    expect(screen.queryByRole("checkbox")).toBeNull();
    await user.type(screen.getByLabelText("Full name"), "Mentee Person");
    await user.type(screen.getByLabelText("Email"), "mentee@example.com");
    await user.type(screen.getByLabelText("Password"), "secret123");
    await user.type(screen.getByLabelText("Confirm password"), "secret123");
    await user.click(screen.getByRole("button", { name: "Create account" }));

    expect(captured.formData?.get("group")).toBe("mentee");
    expect(captured.formData?.get("marketingOptIn")).toBeNull();
    const loginHref = screen.getByRole("link", { name: "Back to log in" }).getAttribute("href");
    expect(loginHref).toContain("group=mentee");
    expect(loginHref).toContain("next=%2Flearn");
  });

  it("attaches field errors to the right fields and keeps group and next", async () => {
    const user = userEvent.setup();
    registerAction.mockResolvedValue(
      state({
        code: "invalid-input",
        message: "Check the highlighted fields.",
        fieldErrors: {
          fullName: "Enter your full name.",
          confirmPassword: "Passwords do not match.",
        },
      }),
    );
    render(<RegisterForm group="mentee" next="/learn" configuredGroups={configuredGroups} />);
    await user.type(screen.getByLabelText("Full name"), "Mentee Person");
    await user.type(screen.getByLabelText("Email"), "mentee@example.com");
    await user.type(screen.getByLabelText("Password"), "secret123");
    await user.type(screen.getByLabelText("Confirm password"), "different123");
    await user.click(screen.getByRole("button", { name: "Create account" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Check the highlighted fields.");
    expect(screen.getByLabelText("Full name")).toHaveAttribute(
      "aria-describedby",
      "register-full-name-error",
    );
    expect(screen.getByLabelText("Confirm password")).toHaveAttribute(
      "aria-describedby",
      "register-confirm-password-error",
    );
    expect(screen.getByText("Passwords do not match.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Mentee" }).getAttribute("href")).toContain(
      "group=mentee",
    );
    expect(screen.getByRole("link", { name: "Mentee" }).getAttribute("href")).toContain(
      "next=%2Flearn",
    );
  });
});
