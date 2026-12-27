export type AuthActionCode =
  | "check-email"
  | "magic-link-sent"
  | "reset-email-sent"
  | "verification-email-sent"
  | "password-updated"
  | "invalid-input"
  | "invalid-recovery"
  | "invalid-credentials"
  | "email-unverified"
  | "unavailable"
  | "callback-failed"
  | "invalid-group";

export type AuthActionState = {
  status: "idle" | "error" | "success";
  code?: AuthActionCode;
  message?: string;
  fieldErrors?: Partial<Record<"email" | "password" | "confirmPassword" | "fullName", string>>;
  group: string;
  next?: string;
  email?: string;
};

export type MarketingActionState = {
  status: "idle" | "error" | "success";
  message?: string;
  marketingOptIn?: boolean;
};

const COPY: Partial<Record<AuthActionCode, string>> = {
  "invalid-credentials":
    "We could not log you in. Check your email and password. You can also request a magic link or reset your password.",
  "magic-link-sent": "If that account exists, a magic link is on its way.",
  "verification-email-sent":
    "If that account needs verification, a new verification link is on its way.",
  "reset-email-sent": "If that account exists, a reset link is on its way.",
  unavailable: "Accounts are not available yet. Please try again shortly.",
};

export function getAuthActionMessage(code: AuthActionCode): string | undefined {
  return COPY[code];
}
