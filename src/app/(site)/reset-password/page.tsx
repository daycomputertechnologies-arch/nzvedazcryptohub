import type { Metadata } from "next";
import { cookies } from "next/headers";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";
import { isAuthConfigured, recoveryCookieName, resolveDefaultGroup } from "@/lib/auth/groups";
import { isRecoveryMarkerValid } from "@/lib/auth/recovery";
import { loadVerifiedAccount } from "@/lib/auth/session";
import { resolveSafeNextPath } from "@/lib/auth/urls";

export const metadata: Metadata = {
  title: "Reset password",
  robots: { index: false, follow: false },
};

type PageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function ResetPasswordPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const group = resolveDefaultGroup(typeof sp.group === "string" ? sp.group : undefined);
  const next = resolveSafeNextPath(typeof sp.next === "string" ? sp.next : "/dashboard");

  const account = await loadVerifiedAccount(group);
  const jar = await cookies();
  const marker = jar.get(recoveryCookieName(group))?.value;
  const recoveryValid =
    account !== null && isRecoveryMarkerValid(marker, account.userId);

  return (
    <main className="px-4 py-16 sm:px-6">
      <ResetPasswordForm
        key={group}
        group={group}
        next={next}
        configuredGroups={{
          general: isAuthConfigured("general"),
          mentee: isAuthConfigured("mentee"),
        }}
        recoveryValid={recoveryValid}
      />
    </main>
  );
}
