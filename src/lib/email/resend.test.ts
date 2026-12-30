import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { VerifiedAccount } from "@/lib/auth/session";
import {
  escapeHtml,
  renderWelcomeEmail,
  sendWelcomeEmailIfNeeded,
  type WelcomeEmailInput,
  type WelcomeSendResult,
} from "./resend";

const resendSend = vi.hoisted(() => vi.fn());
const resendConstructor = vi.hoisted(() => vi.fn());
const createSupabaseClient = vi.hoisted(() => vi.fn());

vi.mock("resend", () => ({
  Resend: class {
    emails = { send: resendSend };
    constructor(apiKey: string) {
      resendConstructor(apiKey);
    }
  },
}));

vi.mock("@supabase/supabase-js", () => ({
  createClient: createSupabaseClient,
}));

function input(overrides: Partial<WelcomeEmailInput> = {}): WelcomeEmailInput {
  return {
    fullName: "Ada Lovelace",
    accountGroup: "mentee",
    siteUrl: "https://nzvedaz.example",
    marketingOptIn: true,
    manageMarketingUrl: "https://nzvedaz.example/account#marketing",
    dashboardUrl: "https://nzvedaz.example/dashboard",
    ...overrides,
  };
}

function account(overrides: Partial<VerifiedAccount> = {}): VerifiedAccount {
  return {
    group: "mentee",
    userId: "mentee-user-1",
    email: "ada@example.com",
    fullName: "Ada Lovelace",
    marketingOptIn: false,
    welcomeEmailSentAt: null,
    ...overrides,
  };
}

type ProfileResult = {
  data: Record<string, unknown> | null;
  error: { message: string } | null;
};

type RpcResult = {
  data: boolean | null;
  error: { message: string } | null;
};

function makeClient(
  profile: ProfileResult = {
    data: {
      full_name: "Profile Ada",
      marketing_opt_in: true,
      welcome_email_sent_at: null,
    },
    error: null,
  },
  rpc: RpcResult = { data: true, error: null },
) {
  const select = vi.fn();
  const eq = vi.fn();
  const maybeSingle = vi.fn(async () => profile);
  const query = { select, eq, maybeSingle };
  select.mockReturnValue(query);
  eq.mockReturnValue(query);
  const from = vi.fn(() => query);
  const rpcFn = vi.fn(async () => rpc);
  const client = { from, rpc: rpcFn } as unknown as SupabaseClient;
  return { client, from, select, eq, maybeSingle, rpc: rpcFn };
}

function logText(spy: ReturnType<typeof vi.spyOn>): string {
  return spy.mock.calls
    .flat()
    .map((value: unknown) =>
      typeof value === "string" ? value : JSON.stringify(value),
    )
    .join(" ");
}

const originalCwd = process.cwd();

beforeEach(() => {
  resendSend.mockReset();
  resendSend.mockResolvedValue({ data: { id: "email-1" }, error: null });
  resendConstructor.mockReset();
  createSupabaseClient.mockReset();
  vi.stubEnv("RESEND_API_KEY", "re_test_key");
  vi.stubEnv("AUTH_EMAIL_FROM", "NZVEDAZ <enquiries@nzvedazcryptohub.io>");
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://nzvedaz.example");
  vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "service-role-key");
  vi.spyOn(console, "warn").mockImplementation(() => undefined);
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});

afterEach(() => {
  process.chdir(originalCwd);
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe("escapeHtml", () => {
  it("escapes all five HTML-sensitive characters", () => {
    expect(escapeHtml(`A & <B> "C" 'D'`)).toBe(
      "A &amp; &lt;B&gt; &quot;C&quot; &#039;D&#039;",
    );
  });
});

describe("renderWelcomeEmail", () => {
  it("renders the real HTML and plain-text welcome templates", () => {
    const content = renderWelcomeEmail(input());

    expect(content.subject).toMatch(/Welcome/i);
    expect(content.html).toContain("<!DOCTYPE html>");
    expect(content.html).toContain("NZVEDAZ Crypto Hub");
    expect(content.text).toContain("Ada Lovelace");
    expect(content.text).not.toMatch(/<html|<table|<a\s/i);
  });

  it("escapes user-controlled names in HTML", () => {
    const content = renderWelcomeEmail(
      input({ fullName: `A & <B> "C" 'D'` }),
    );

    expect(content.html).toContain(
      "A &amp; &lt;B&gt; &quot;C&quot; &#039;D&#039;",
    );
    expect(content.html).not.toContain("<B>");
    expect(content.text).toContain(`A & <B> "C" 'D'`);
  });

  it("replaces every declared placeholder and leaves no template tokens", () => {
    for (const accountGroup of ["general", "mentee"] as const) {
      for (const marketingOptIn of [true, false]) {
        const content = renderWelcomeEmail(
          input({ accountGroup, marketingOptIn }),
        );

        expect(content.html).not.toMatch(/\{\{[^}]*\}\}/);
        expect(content.text).not.toMatch(/\{\{[^}]*\}\}/);
        expect(content.html).toContain("https://nzvedaz.example/dashboard");
        expect(content.html).toContain("https://nzvedaz.example/account");
        expect(content.text).toContain("https://nzvedaz.example/dashboard");
        expect(content.text).toContain("https://nzvedaz.example/account");
      }
    }
  });

  it("replaces values in a single pass without expanding inserted tokens", () => {
    const content = renderWelcomeEmail(
      input({ fullName: "{{dashboard_url}}" }),
    );

    expect(content.html).toContain("{{dashboard_url}}");
    expect(content.text).toContain("{{dashboard_url}}");
    expect(content.text).not.toContain("https://nzvedaz.example/dashboard\n");
  });

  it("uses different copy for Mentee and General accounts", () => {
    const mentee = renderWelcomeEmail(
      input({ accountGroup: "mentee", marketingOptIn: false }),
    );
    const general = renderWelcomeEmail(
      input({ accountGroup: "general", marketingOptIn: false }),
    );

    expect(mentee.html).toContain("Mentee account");
    expect(mentee.html).toContain("Mentees-only");
    expect(mentee.text).toContain("Mentee account");
    expect(mentee.text).toContain("Mentees-only");
    expect(general.html).toContain("General account");
    expect(general.html).toContain("public lessons");
    expect(general.html).not.toContain("Mentees-only");
    expect(mentee.html).not.toBe(general.html);
  });

  it("shows marketing preference copy and links when opted in", () => {
    const optedIn = renderWelcomeEmail(input({ marketingOptIn: true }));
    const optedOut = renderWelcomeEmail(input({ marketingOptIn: false }));

    expect(optedIn.html).toContain("https://nzvedaz.example/account#marketing");
    expect(optedIn.text).toContain("https://nzvedaz.example/account#marketing");
    expect(optedOut.html).not.toContain("https://nzvedaz.example/account#marketing");
    expect(optedOut.text).not.toContain("https://nzvedaz.example/account#marketing");
  });

  it("uses width below 600px, inline styles, and no remote images", () => {
    const content = renderWelcomeEmail(input());

    expect(content.html).not.toMatch(/width\s*=\s*["']?600\b/i);
    expect(content.html).toMatch(/max-width:\s*560px/i);
    expect(content.html).not.toMatch(/<style[\s>]/i);
    expect(content.html).toMatch(/<body[^>]+style=/i);
    expect(content.html).toMatch(/<table[^>]+style=/i);
    expect(content.html).not.toMatch(/<img[^>]+src=["']https?:/i);
    expect(content.html).not.toMatch(/\{\{#if|\{\{\/if/);
  });

  it("includes matching HTML and plain-text links", () => {
    const content = renderWelcomeEmail(input());
    const htmlUrls = Array.from(
      content.html.matchAll(/href=["'](https?:\/\/[^"']+)["']/g),
      (match) => match[1],
    );
    const textUrls = new Set(
      Array.from(
        content.text.matchAll(/https?:\/\/[^\s<>()]+/g),
        (match) => match[0],
      ),
    );

    expect(htmlUrls.length).toBeGreaterThan(0);
    for (const url of htmlUrls) {
      expect(textUrls.has(url)).toBe(true);
    }
    expect(content.html).toContain("mailto:enquiries@nzvedazcryptohub.io");
    expect(content.text).toContain("enquiries@nzvedazcryptohub.io");
  });

  it("strips HTML tags from the text template and reads relative to rootDir", () => {
    const root = mkdtempSync(path.join(tmpdir(), "nzvedaz-email-"));
    try {
      writeFileSync(
        path.join(root, "welcome.html"),
        "<p>Hello {{full_name}}.</p>",
      );
      writeFileSync(
        path.join(root, "welcome.txt"),
        "<p>Hello {{full_name}}.</p>",
      );

      const content = renderWelcomeEmail(input({ fullName: "Ada" }), root);

      expect(content.text).toBe("Hello Ada.");
      expect(content.html).toBe("<p>Hello Ada.</p>");
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});

describe("sendWelcomeEmailIfNeeded", () => {
  it.each([
    ["API key", "", "NZVEDAZ <enquiries@nzvedazcryptohub.io>"],
    ["sender", "re_test_key", ""],
  ])(
    "returns unavailable without sending or marking when %s is missing",
    async (_label, apiKey, from) => {
      vi.stubEnv("RESEND_API_KEY", apiKey);
      vi.stubEnv("AUTH_EMAIL_FROM", from);
      const fake = makeClient();

      const result = await sendWelcomeEmailIfNeeded(account(), fake.client);

      expect(result).toBe<WelcomeSendResult>("unavailable");
      expect(fake.from).not.toHaveBeenCalled();
      expect(fake.rpc).not.toHaveBeenCalled();
      expect(resendConstructor).not.toHaveBeenCalled();
      expect(resendSend).not.toHaveBeenCalled();
      const warning = logText(vi.mocked(console.warn));
      expect(warning).toBeTruthy();
      expect(warning).not.toContain("ada@example.com");
      expect(warning).not.toContain("Ada Lovelace");
      expect(warning).not.toContain("re_test_key");
    },
  );

  it("returns unavailable for an invalid site URL without sending", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "not a url");
    const fake = makeClient();

    const result = await sendWelcomeEmailIfNeeded(account(), fake.client);

    expect(result).toBe("unavailable");
    expect(fake.rpc).not.toHaveBeenCalled();
    expect(resendSend).not.toHaveBeenCalled();
  });

  it("returns already-sent when the account already has a welcome timestamp", async () => {
    const fake = makeClient();

    const result = await sendWelcomeEmailIfNeeded(
      account({ welcomeEmailSentAt: "2026-01-01T00:00:00.000Z" }),
      fake.client,
    );

    expect(result).toBe("already-sent");
    expect(fake.from).not.toHaveBeenCalled();
    expect(fake.rpc).not.toHaveBeenCalled();
    expect(resendSend).not.toHaveBeenCalled();
  });

  it("checks the user-scoped profile and skips when welcome_email_sent_at is set", async () => {
    const fake = makeClient({
      data: {
        full_name: "Profile Ada",
        marketing_opt_in: false,
        welcome_email_sent_at: "2026-01-02T00:00:00.000Z",
      },
      error: null,
    });

    const result = await sendWelcomeEmailIfNeeded(account(), fake.client);

    expect(result).toBe("already-sent");
    expect(fake.from).toHaveBeenCalledWith("profiles");
    expect(fake.select).toHaveBeenCalledWith(
      "full_name, marketing_opt_in, welcome_email_sent_at",
    );
    expect(fake.eq).toHaveBeenCalledWith("id", "mentee-user-1");
    expect(fake.maybeSingle).toHaveBeenCalled();
    expect(resendSend).not.toHaveBeenCalled();
    expect(fake.rpc).not.toHaveBeenCalled();
  });

  it("sends with the official client and idempotency key, then marks sent", async () => {
    const fake = makeClient();

    const result = await sendWelcomeEmailIfNeeded(account(), fake.client);

    expect(result).toBe("sent");
    expect(resendConstructor).toHaveBeenCalledWith("re_test_key");
    expect(resendSend).toHaveBeenCalledTimes(1);
    const [payload, options] = resendSend.mock.calls[0];
    expect(payload).toMatchObject({
      from: "NZVEDAZ <enquiries@nzvedazcryptohub.io>",
      to: "ada@example.com",
      subject: expect.stringMatching(/Welcome/i),
      html: expect.stringContaining("Profile Ada"),
      text: expect.stringContaining("Profile Ada"),
    });
    expect(payload.html).toContain("https://nzvedaz.example/account#marketing");
    expect(options).toEqual({
      idempotencyKey: "welcome-mentee-mentee-user-1",
    });
    expect(fake.rpc).toHaveBeenCalledWith("mark_welcome_email_sent");
    expect(resendSend.mock.invocationCallOrder[0]).toBeLessThan(
      fake.rpc.mock.invocationCallOrder[0],
    );
  });

  it("does not mark the profile when the provider fails", async () => {
    resendSend.mockResolvedValue({
      data: null,
      error: { message: "provider down", name: "application_error" },
    });
    const fake = makeClient();

    const result = await sendWelcomeEmailIfNeeded(account(), fake.client);

    expect(result).toBe("skipped-after-failure");
    expect(resendSend).toHaveBeenCalledTimes(1);
    expect(fake.rpc).not.toHaveBeenCalled();
  });

  it("returns failed without marking when the provider throws", async () => {
    resendSend.mockRejectedValue(new Error("socket closed"));
    const fake = makeClient();

    const result = await sendWelcomeEmailIfNeeded(account(), fake.client);

    expect(result).toBe("skipped-after-failure");
    expect(fake.rpc).not.toHaveBeenCalled();
  });

  it("returns failed after a successful provider send when the RPC fails", async () => {
    const fake = makeClient(undefined, {
      data: null,
      error: { message: "rpc unavailable" },
    });

    const result = await sendWelcomeEmailIfNeeded(account(), fake.client);

    expect(result).toBe("failed");
    expect(resendSend).toHaveBeenCalledTimes(1);
    expect(fake.rpc).toHaveBeenCalledWith("mark_welcome_email_sent");
  });

  it("fails closed without sending when the profile cannot be loaded", async () => {
    const fake = makeClient({ data: null, error: { message: "no profile" } });

    const result = await sendWelcomeEmailIfNeeded(account(), fake.client);

    expect(result).toBe("failed");
    expect(resendSend).not.toHaveBeenCalled();
    expect(fake.rpc).not.toHaveBeenCalled();
  });

  it("never logs recipient email, full name, or API key on failures", async () => {
    resendSend.mockResolvedValue({
      data: null,
      error: { message: "provider down" },
    });
    const fake = makeClient();

    await sendWelcomeEmailIfNeeded(account(), fake.client);

    const logs = [
      logText(vi.mocked(console.warn)),
      logText(vi.mocked(console.error)),
    ].join(" ");
    expect(logs).toBeTruthy();
    expect(logs).not.toContain("ada@example.com");
    expect(logs).not.toContain("Ada Lovelace");
    expect(logs).not.toContain("re_test_key");
  });

  it("uses only the supplied user client and never constructs a service-role client", async () => {
    const fake = makeClient();

    await sendWelcomeEmailIfNeeded(account(), fake.client);

    expect(createSupabaseClient).not.toHaveBeenCalled();
    expect(fake.from).toHaveBeenCalledTimes(1);
    expect(fake.eq).toHaveBeenCalledWith("id", "mentee-user-1");
  });
});

