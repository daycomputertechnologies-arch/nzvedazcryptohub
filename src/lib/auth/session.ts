import { cache } from "react";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { isAuthConfigured, type AccountGroup } from "./groups";
import { createServerSupabaseClient } from "./server";

export type VerifiedAccount = {
  group: AccountGroup;
  userId: string;
  email: string;
  fullName: string;
  marketingOptIn: boolean;
  welcomeEmailSentAt: string | null;
};

export type AccountSessions = {
  general: VerifiedAccount | null;
  mentee: VerifiedAccount | null;
};

type LegacyUser = User & { confirmed_at?: string | null };

type ProfileRow = {
  full_name: unknown;
  marketing_opt_in: unknown;
  welcome_email_sent_at: unknown;
};

function normalizeName(value: unknown): string | null {
  if (typeof value !== "string") return null;

  const normalized = value.trim().replace(/\s+/g, " ");
  return normalized.length > 0 ? normalized : null;
}

function isConfirmed(user: User): boolean {
  return Boolean(user.email_confirmed_at || (user as LegacyUser).confirmed_at);
}

function toProfileRow(value: unknown): ProfileRow | null {
  if (typeof value !== "object" || value === null) return null;

  const row = value as Record<string, unknown>;
  return {
    full_name: row.full_name,
    marketing_opt_in: row.marketing_opt_in,
    welcome_email_sent_at: row.welcome_email_sent_at,
  };
}

function resolveFullName(user: User, email: string, profile: ProfileRow | null): string {
  const metadata = user.user_metadata as Record<string, unknown> | undefined;

  return (
    normalizeName(profile?.full_name) ??
    normalizeName(metadata?.full_name) ??
    normalizeName(email.split("@")[0]) ??
    email
  );
}

export async function getVerifiedAccount(
  client: SupabaseClient,
  group: AccountGroup,
): Promise<VerifiedAccount | null> {
  let authResult: Awaited<ReturnType<SupabaseClient["auth"]["getUser"]>>;

  try {
    authResult = await client.auth.getUser();
  } catch {
    return null;
  }

  if (authResult.error || !authResult.data.user) return null;

  const user = authResult.data.user;
  const email = user.email?.trim() ?? "";

  if (email === "" || !isConfirmed(user)) return null;

  let profileResult: { data: unknown; error: { message: string } | null };

  try {
    profileResult = await client
      .from("profiles")
      .select("id, full_name, marketing_opt_in, welcome_email_sent_at")
      .eq("id", user.id)
      .maybeSingle();
  } catch {
    return null;
  }

  if (profileResult.error) return null;
  const profile = toProfileRow(profileResult.data);

  return {
    group,
    userId: user.id,
    email,
    fullName: resolveFullName(user, email, profile),
    marketingOptIn: profile?.marketing_opt_in === true,
    welcomeEmailSentAt:
      typeof profile?.welcome_email_sent_at === "string"
        ? profile.welcome_email_sent_at
        : null,
  };
}

async function loadVerifiedAccountUncached(
  group: AccountGroup,
): Promise<VerifiedAccount | null> {
  if (!isAuthConfigured(group)) return null;

  try {
    const client = await createServerSupabaseClient(group);
    return await getVerifiedAccount(client, group);
  } catch {
    return null;
  }
}

export const loadVerifiedAccount = cache(loadVerifiedAccountUncached);

async function loadAccountSessionsUncached(): Promise<AccountSessions> {
  const [general, mentee] = await Promise.all([
    loadVerifiedAccount("general"),
    loadVerifiedAccount("mentee"),
  ]);

  return { general, mentee };
}

export const loadAccountSessions = cache(loadAccountSessionsUncached);

export function selectActiveAccount(sessions: AccountSessions): VerifiedAccount | null {
  return sessions.mentee ?? sessions.general ?? null;
}
