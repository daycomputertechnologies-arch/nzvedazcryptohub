import { readFileSync } from "fs";
import path from "path";
import { Resend } from "resend";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { VerifiedAccount } from "@/lib/auth/session";
import { getSiteUrl, type AccountGroup } from "@/lib/auth/groups";

export type WelcomeEmailInput = {
  fullName: string;
  accountGroup: AccountGroup;
  siteUrl: string;
  marketingOptIn: boolean;
  manageMarketingUrl: string;
  dashboardUrl: string;
};

export type WelcomeEmailContent = {
  html: string;
  text: string;
  subject: string;
};

export type WelcomeRecipient = { email: string; fullName: string };

export type WelcomeSendResult = "sent" | "already-sent" | "unavailable" | "skipped-after-failure" | "failed";

const templateTokenPattern = /\{\{\s*([a-z_]+)\s*\}\}/g;

function readTemplate(rootDir: string | undefined, name: string, subdir = "auth"): string {
  // When rootDir is supplied (e.g. in tests), templates are read directly from it.
  // Otherwise, templates live under <cwd>/emails/<subdir>/<name>.
  const directory = rootDir ?? path.join(process.cwd(), "emails", subdir);
  return readFileSync(path.join(directory, name), "utf-8");
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function unescapeHtml(value: string): string {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'");
}

function removeMarketingConditional(template: string, includeMarketing: boolean): string {
  return template.replace(/\{\{#if marketing_opt_in\}\}([\s\S]*?)\{\{\/if\}\}/g, (_, block: string) => (includeMarketing ? block : ""));
}

function collectTemplateTokens(template: string): string[] {
  const tokens = new Set<string>();
  for (const match of template.matchAll(templateTokenPattern)) tokens.add(match[1] as string);
  return [...tokens];
}

function renderTemplate(template: string, values: Record<string, string>): string {
  for (const token of collectTemplateTokens(template)) {
    if (!(token in values)) throw new Error(`Unknown welcome email template token: ${token}`);
  }
  return template.replace(templateTokenPattern, (_, key: string) => values[key]);
}

export function renderWelcomeEmail(input: WelcomeEmailInput, rootDir?: string): WelcomeEmailContent {
  const currentYear = new Date().getFullYear().toString();
  const accountSummary = input.accountGroup === "mentee" ? "Mentees-only lessons" : "public lessons";
  const accountGroupLabel = input.accountGroup === "mentee" ? "Mentee account" : "General account";
  const base = {
    account_group: accountGroupLabel,
    account_summary: accountSummary,
    dashboard_url: input.dashboardUrl,
    account_url: `${input.siteUrl}/account`,
    current_year: currentYear,
    preference_copy: input.manageMarketingUrl,
    marketing_url: input.manageMarketingUrl,
  };
  const htmlValues = { ...base, full_name: escapeHtml(input.fullName) };

  const htmlTemplate = removeMarketingConditional(readTemplate(rootDir, "welcome.html"), input.marketingOptIn);
  const textTemplate = removeMarketingConditional(readTemplate(rootDir, "welcome.txt"), input.marketingOptIn);

  const html = renderTemplate(htmlTemplate, htmlValues);

  // Preserve raw user values in text while stripping template HTML tags.
  const sentinels: Record<string, string> = {};
  const textValues: Record<string, string> = { ...base, full_name: input.fullName };
  for (const [k, v] of Object.entries(textValues)) {
    const token = `__NZV_${k.toUpperCase()}__`;
    sentinels[token] = v;
    textValues[k] = token;
  }
  let text = renderTemplate(textTemplate, textValues).replace(/<[^>]+>/g, "");
  for (const [token, value] of Object.entries(sentinels)) {
    text = text.split(token).join(value);
  }
  text = unescapeHtml(text);

  return { html, text, subject: "Welcome to NZVEDAZ Crypto Hub" };
}

export async function sendWelcomeEmailIfNeeded(
  account: VerifiedAccount,
  client: SupabaseClient,
): Promise<WelcomeSendResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.AUTH_EMAIL_FROM?.trim();
  if (!apiKey || !from) {
    console.warn("Resend API key or sender is not configured; welcome email not sent.");
    return "unavailable";
  }
  if (account.welcomeEmailSentAt) return "already-sent";
  const siteUrl = getSiteUrl();
  if (siteUrl === null) {
    console.warn("Site URL is not configured; welcome email not sent.");
    return "unavailable";
  }

  let profile: Record<string, unknown> | null = null;
  let profileError: { message: string } | null = null;
  try {
    const result = await client
      .from("profiles")
      .select("full_name, marketing_opt_in, welcome_email_sent_at")
      .eq("id", account.userId)
      .maybeSingle();
    profile = (result.data as Record<string, unknown> | null) ?? null;
    profileError = result.error;
  } catch {
    return "failed";
  }

  if (profileError) {
    console.warn("Unable to load account profile; welcome email not sent.");
    return "failed";
  }
  if (profile?.welcome_email_sent_at) return "already-sent";

  const fullName = typeof profile?.full_name === "string" ? profile.full_name : account.fullName;
  const marketingOptIn = profile?.marketing_opt_in === true;
  const input: WelcomeEmailInput = {
    fullName,
    accountGroup: account.group,
    siteUrl,
    marketingOptIn,
    manageMarketingUrl: `${siteUrl}/account#marketing`,
    dashboardUrl: `${siteUrl}/dashboard`,
  };
  const { html, text, subject } = renderWelcomeEmail(input);
  const resend = new Resend(apiKey);
  const idempotencyKey = `welcome-${account.group}-${account.userId}`;

  let sendResult: { data: unknown; error: unknown };
  try {
    sendResult = (await resend.emails.send({ from, to: account.email, subject, html, text }, { idempotencyKey })) as { data: unknown; error: unknown };
  } catch {
    console.warn("Welcome email provider failed; sending was skipped.");
    return "skipped-after-failure";
  }

  if (sendResult.error || !sendResult.data) {
    console.warn("Welcome email provider failed; sending was skipped.");
    return "skipped-after-failure";
  }

  try {
    const rpcResult = await client.rpc("mark_welcome_email_sent");
    if (rpcResult.error || rpcResult.data !== true) {
      console.warn("Welcome email sent, but profile update failed.");
      return "failed";
    }
  } catch {
    console.warn("Welcome email sent, but profile update failed.");
    return "failed";
  }

  return "sent";
}


export type OrderVerifiedEmailInput = {
  to: string;
  customerName: string;
  orderRef: string;
  siteUrl: string;
};

export type OrderVerifiedSendResult = "sent" | "unavailable" | "failed";

export function renderOrderVerifiedEmail(input: OrderVerifiedEmailInput, rootDir?: string): WelcomeEmailContent {
  const now = new Date().getFullYear().toString();
  const values: Record<string, string> = {
    customer_name: input.customerName,
    order_ref: input.orderRef,
    site_url: input.siteUrl,
    current_year: now,
  };
  const html = renderTemplate(readTemplate(rootDir, "order-verified.html", "orders"), { ...values, customer_name: escapeHtml(values.customer_name) });
  const text = readTemplate(rootDir, "order-verified.txt", "orders");
  const renderedText = renderTemplate(text, values);
  return { html, text: renderedText, subject: `Your NZVEDAZ order ${input.orderRef} is verified` };
}

export async function sendOrderVerifiedEmail(
  input: OrderVerifiedEmailInput,
): Promise<OrderVerifiedSendResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.AUTH_EMAIL_FROM?.trim();
  if (!apiKey || !from) {
    console.warn("Resend API key or sender is not configured; order confirmation not sent.");
    return "unavailable";
  }
  let content: WelcomeEmailContent;
  try {
    content = renderOrderVerifiedEmail(input);
  } catch (err) {
    console.warn("Order confirmation template failed to render.", err);
    return "failed";
  }

  const resend = new Resend(apiKey);
  try {
    const result = (await resend.emails.send({ from, to: input.to, subject: content.subject, html: content.html, text: content.text })) as { data: unknown; error: unknown };
    if (result.error || !result.data) {
      console.warn("Order confirmation email failed to send.");
      return "failed";
    }
    return "sent";
  } catch {
    console.warn("Order confirmation email provider failed.");
    return "failed";
  }
}



export type AdminOtpEmailInput = {
  to: string;
  code: string;
  expiresInMinutes: number;
};

export type AdminOtpSendResult = "sent" | "unavailable" | "failed";

export function renderAdminOtpEmail(input: AdminOtpEmailInput, rootDir?: string): WelcomeEmailContent {
  const now = new Date().getFullYear().toString();
  const values: Record<string, string> = {
    code: input.code,
    expires_in: String(input.expiresInMinutes),
    current_year: now,
  };
  const html = renderTemplate(readTemplate(rootDir, "admin-otp.html", "admin"), values);
  const text = renderTemplate(readTemplate(rootDir, "admin-otp.txt", "admin"), values);
  return { html, text, subject: "Your NZVEDAZ admin verification code" };
}

export async function sendAdminOtpEmail(input: AdminOtpEmailInput): Promise<AdminOtpSendResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.AUTH_EMAIL_FROM?.trim();
  if (!apiKey || !from) {
    console.warn("Resend API key or sender is not configured; admin OTP not sent.");
    return "unavailable";
  }
  let content: WelcomeEmailContent;
  try {
    content = renderAdminOtpEmail(input);
  } catch (err) {
    console.warn("Admin OTP template failed to render.", err);
    return "failed";
  }

  const resend = new Resend(apiKey);
  try {
    const result = (await resend.emails.send({ from, to: input.to, subject: content.subject, html: content.html, text: content.text })) as { data: unknown; error: unknown };
    if (result.error || !result.data) {
      console.warn("Admin OTP email failed to send.");
      return "failed";
    }
    return "sent";
  } catch {
    console.warn("Admin OTP email provider failed.");
    return "failed";
  }
}
