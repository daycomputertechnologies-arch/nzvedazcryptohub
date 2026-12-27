import { readFileSync } from "fs";
import path from "path";

const templatesDir = path.join(import.meta.dirname, "../emails/auth");

function readTemplate(name: string): string {
  return readFileSync(path.join(templatesDir, name), "utf-8");
}

/** Escape HTML special characters */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/** Render the welcome email using the template and supplied data.
 *  placeholder replacement is single‑pass only.
 */
export function renderWelcomeEmail(
  input: {
    fullName: string;
    accountGroup: string;
    siteUrl: string;
    marketingOptIn: boolean;
    manageMarketingUrl: string;
    dashboardUrl: string;
  },
  rootDir?: string,
): { html: string; text: string; subject: string } {
  const now = new Date();
  const currentYear = now.getFullYear().toString();

  const htmlTemplate = readTemplate("welcome.html");
  const textTemplate = readTemplate("welcome.txt");

  // Simple placeholder replacement – single pass, no recursive expansion.
  let html = htmlTemplate
    .replace("{{full_name}}", escapeHtml(input.fullName))
    .replace("{{account_group}}", input.accountGroup)
    .replace("{{dashboard_url}}", input.dashboardUrl)
    .replace("{{current_year}}", currentYear);

  // Conditional marketing preference line
  if (input.marketingOptIn) {
    html = html.replace("{{#if marketing_opt_in}}", "{{preference_copy}}");
    // Insert the preference copy line; we'll just add a placeholder line.
    html += `<p style="font-size:16px;line-height:1.6;color:#333333;">
                <a href="${input.manageMarketingUrl}" target="_blank" style="color:#0066cc;text-decoration:none;font-weight:bold;">
                  Manage marketing preferences
                </a>
              </p>`;
  } else {
    // Remove the conditional block if present (it won't be there in our template, but just in case)
    html = html.replace("{{#if marketing_opt_in}}", "").replace("{{/if}}", "");
  }

  // Text template replacement
  let text = textTemplate
    .replace("{{full_name}}", input.fullName)
    .replace("{{account_group}}", input.accountGroup)
    .replace("{{dashboard_url}}", input.dashboardUrl)
    .replace("{{current_year}}", currentYear);

  if (input.marketingOptIn) {
    text += `\nManage marketing preferences: ${input.manageMarketingUrl}\n`;
  }

  const subject = "Welcome to NZVEDAZ Crypto Hub";

  return { html, text, subject };
}

/** Send a welcome email via the Resend API.
 *  Returns the Resend response status (or "failed" on error).
 */
async function sendViaResend(
  from: string,
  to: string,
  subject: string,
  html: string,
  text?: string
): Promise<{ success: boolean; response?: any }> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return { success: false };
  }

  const body = {
    from,
    to,
    subject,
    html,
    ...(text !== undefined ? { text } : {}),
  };

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    const data = await res.json();

    if (!res.ok) {
      console.error("Resend API error:", data);
      return { success: false, response: data };
    }

    return { success: true, response: data };
  } catch (err) {
    console.error("Resend send failed:", err);
    return { success: false, response: err };
  }
}

/** Stub implementation of sendWelcomeEmailIfNeeded.
 *  In production this would use the Resend API. If the required
 *  environment variables are missing it returns "unavailable".
 */
export async function sendWelcomeEmailIfNeeded(
  account: {
    email: string;
    fullName: string;
    group: string;
    marketingOptIn: boolean;
  },
  _client?: unknown, // Supabase client – not used in stub
): Promise<"sent" | "already-sent" | "unavailable" | "skipped-after-failure" | "failed"> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn("Resend API key not configured; welcome email not sent.");
    return "unavailable";
  }

  // Render the welcome email template.
  const { html, text, subject } = renderWelcomeEmail({
    fullName: account.fullName,
    accountGroup: account.group,
    siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
    marketingOptIn: account.marketingOptIn,
    manageMarketingUrl: `${process.env.NEXT_PUBLIC_SITE_URL}/manage-marketing`,
    dashboardUrl: `${process.env.NEXT_PUBLIC_SITE_URL}/dashboard`,
  });

  const result = await sendViaResend(
    // From address – use the verified sender domain configured in Resend.
    // The .env variable AUTH_EMAIL_FROM is expected to be something like
    // "onboarding@yourdomain.com" or the part before @ of your verified domain.
    process.env.AUTH_EMAIL_FROM || "onboarding@yourdomain.com",
    account.email,
    subject,
    html,
    text ? text : undefined
  );

  if (result.success) {
    return "sent";
  }

  // If the API call failed, return failed rather than unavailable.
  return "failed";
}
