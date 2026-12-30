import type { ReactNode } from "react";
import { ChatWidget } from "@/components/chat/ChatWidget";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { InstallAppBanner } from "@/components/ui/InstallAppBanner";
import { logoutAction } from "@/lib/auth/actions";
import { loadAccountSessions, selectActiveAccount } from "@/lib/auth/session";

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const sessions = await loadAccountSessions();
  const active = selectActiveAccount(sessions);
  const accounts = [sessions.general, sessions.mentee]
    .filter((a): a is NonNullable<typeof a> => a !== null)
    .map((a) => ({ group: a.group, fullName: a.fullName }));

  return (
    <>
      <Header accounts={accounts} activeGroup={active?.group ?? null} logoutAction={logoutAction} />
      <main id="main">{children}</main>
      <Footer />
      <ChatWidget />
      <InstallAppBanner />
    </>
  );
}
