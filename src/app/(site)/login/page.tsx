import type { Metadata } from "next";
import { LoginForm, type AuthInitialNotice } from "@/components/auth/LoginForm";
import {
  getAuthActionMessage,
  getAuthActionMessageForCode,
} from "@/lib/auth/action-state";
import { isAuthConfigured, resolveDefaultGroup } from "@/lib/auth/groups";
import { resolveSafeNextPath } from "@/lib/auth/urls";

export const metadata: Metadata = {
  title: "Log in",
  robots: { index: false, follow: false },
};

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function LoginPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const group = resolveDefaultGroup(typeof sp.group === "string" ? sp.group : undefined);
  const next = resolveSafeNextPath(typeof sp.next === "string" ? sp.next : "/dashboard");
  const configuredGroups = {
    general: isAuthConfigured("general"),
    mentee: isAuthConfigured("mentee"),
  };

  const errorMessage = getAuthActionMessageForCode(sp.error);
  const resetMessage =
    sp.reset === "success" ? getAuthActionMessage("password-updated") : undefined;
  const initialNotice: AuthInitialNotice | undefined = errorMessage
    ? { tone: "error", message: errorMessage }
    : resetMessage
      ? { tone: "success", message: resetMessage }
      : undefined;

  return (
    <main className="px-4 py-16 sm:px-6">
      <LoginForm
        key={group}
        group={group}
        next={next}
        configuredGroups={configuredGroups}
        initialNotice={initialNotice}
      />
    </main>
  );
}
