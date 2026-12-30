import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";
import { isAuthConfigured, resolveDefaultGroup } from "@/lib/auth/groups";
import { resolveSafeNextPath } from "@/lib/auth/urls";

export const metadata: Metadata = {
  title: "Forgot password",
  robots: { index: false, follow: false },
};

type PageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function ForgotPasswordPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const group = resolveDefaultGroup(typeof sp.group === "string" ? sp.group : undefined);
  const next = resolveSafeNextPath(typeof sp.next === "string" ? sp.next : "/dashboard");

  return (
    <main className="px-4 py-16 sm:px-6">
      <ForgotPasswordForm
        key={group}
        group={group}
        next={next}
        configuredGroups={{
          general: isAuthConfigured("general"),
          mentee: isAuthConfigured("mentee"),
        }}
      />
    </main>
  );
}
