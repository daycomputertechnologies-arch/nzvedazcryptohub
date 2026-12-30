import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import type { createServerClient } from "@supabase/ssr";
import { AUTH_COOKIE_NAMES, AUTH_GROUPS, type AccountGroup } from "./groups";
import type { CollectedCookie } from "./proxy";

type ServerClientOptions = NonNullable<Parameters<typeof createServerClient>[2]>;

type MockClientRecord = {
  group: AccountGroup;
  url: string;
  anonKey: string;
  options: ServerClientOptions;
  getUser: ReturnType<typeof vi.fn>;
};

type MockHandlers = Partial<Record<AccountGroup, (record: MockClientRecord) => void | Promise<void>>>;

function getSetAll(record: MockClientRecord) {
  const methods = record.options.cookies as {
    setAll?: (cookies: CollectedCookie[], headers: Record<string, string>) => void | Promise<void>;
  };

  return methods.setAll;
}

function createMockFactory(handlers: MockHandlers = {}) {
  const records: MockClientRecord[] = [];
  const createClient = vi.fn((url: string, anonKey: string, options: ServerClientOptions) => {
    const cookieName = options.cookieOptions?.name;
    const group = AUTH_GROUPS.find((candidate) => AUTH_COOKIE_NAMES[candidate] === cookieName);

    if (!group) {
      throw new Error(`unexpected cookie name: ${String(cookieName)}`);
    }

    const record = {
      group,
      url,
      anonKey,
      options,
      getUser: vi.fn(async () => {
        await handlers[group]?.(record);
        return { data: { user: null }, error: null };
      }),
    } satisfies MockClientRecord;

    records.push(record);
    return { auth: { getUser: record.getUser } };
  });

  return {
    createClient: createClient as unknown as typeof createServerClient,
    createClientMock: createClient,
    records,
  };
}

function setEnv() {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://site.example");
  vi.stubEnv("NEXT_PUBLIC_GENERAL_SUPABASE_URL", "https://general.supabase.example");
  vi.stubEnv("NEXT_PUBLIC_GENERAL_SUPABASE_ANON_KEY", "general-anon-key");
  vi.stubEnv("NEXT_PUBLIC_MENTEE_SUPABASE_URL", "https://mentee.supabase.example");
  vi.stubEnv("NEXT_PUBLIC_MENTEE_SUPABASE_ANON_KEY", "mentee-anon-key");
}

function requestWithCookies(cookie: string) {
  return new NextRequest("https://site.example/dashboard", {
    headers: cookie ? { cookie } : undefined,
  });
}

function finalRequestCookies(response: Response): string {
  return response.headers.get("x-middleware-request-cookie") ?? "";
}

describe("createAuthProxy", () => {
  beforeEach(() => {
    setEnv();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("returns NextResponse.next() without creating clients when no auth cookies are present", async () => {
    const { createAuthProxy } = await import("./proxy");
    const { createClient, createClientMock } = createMockFactory();
    const proxy = createAuthProxy({ createClient });

    const response = await proxy(requestWithCookies("theme=dark"));

    expect(response.headers.get("x-middleware-next")).toBe("1");
    expect(response.headers.get("x-middleware-request-cookie")).toBeNull();
    expect(createClientMock).not.toHaveBeenCalled();
  });

  it("creates only the General client when just a General cookie is present", async () => {
    const { createAuthProxy } = await import("./proxy");
    const { createClient, records } = createMockFactory();
    const proxy = createAuthProxy({ createClient });

    const response = await proxy(requestWithCookies(`${AUTH_COOKIE_NAMES.general}=general-token`));

    expect(response.headers.get("x-middleware-next")).toBe("1");
    expect(records.map((record) => record.group)).toEqual(["general"]);
    expect(records[0].url).toBe("https://general.supabase.example");
    expect(records[0].anonKey).toBe("general-anon-key");
    expect(records[0].options.cookieOptions?.name).toBe(AUTH_COOKIE_NAMES.general);
    expect(records[0].getUser).toHaveBeenCalledTimes(1);
  });

  it("creates only the Mentee client when just a Mentee cookie is present", async () => {
    const { createAuthProxy } = await import("./proxy");
    const { createClient, records } = createMockFactory();
    const proxy = createAuthProxy({ createClient });

    const response = await proxy(
      requestWithCookies(`${AUTH_COOKIE_NAMES.mentee}.0=mentee-token`),
    );

    expect(response.headers.get("x-middleware-next")).toBe("1");
    expect(records.map((record) => record.group)).toEqual(["mentee"]);
    expect(records[0].url).toBe("https://mentee.supabase.example");
    expect(records[0].anonKey).toBe("mentee-anon-key");
    expect(records[0].options.cookieOptions?.name).toBe(AUTH_COOKIE_NAMES.mentee);
    expect(records[0].getUser).toHaveBeenCalledTimes(1);
  });

  it("creates both clients and keeps each group's cookie writes separate", async () => {
    const { createAuthProxy } = await import("./proxy");
    const { createClient, records } = createMockFactory({
      general: async (record) => {
        await getSetAll(record)?.(
          [
            {
              name: AUTH_COOKIE_NAMES.general,
              value: "general-refreshed",
              options: { path: "/", maxAge: 3600 },
            },
          ],
          {},
        );
      },
      mentee: async (record) => {
        await getSetAll(record)?.(
          [
            {
              name: `${AUTH_COOKIE_NAMES.mentee}.0`,
              value: "mentee-refreshed-0",
              options: { path: "/", maxAge: 3600 },
            },
          ],
          {},
        );
      },
    });
    const proxy = createAuthProxy({ createClient });

    const response = await proxy(
      requestWithCookies(
        `${AUTH_COOKIE_NAMES.general}=general-old; ${AUTH_COOKIE_NAMES.mentee}.0=mentee-old`,
      ),
    );

    expect(records.map((record) => record.group)).toEqual(["general", "mentee"]);
    expect(response.cookies.getAll().map(({ name, value }) => ({ name, value }))).toEqual([
      { name: AUTH_COOKIE_NAMES.general, value: "general-refreshed" },
      { name: `${AUTH_COOKIE_NAMES.mentee}.0`, value: "mentee-refreshed-0" },
    ]);

    const cookie = finalRequestCookies(response);
    expect(cookie).toContain(`${AUTH_COOKIE_NAMES.general}=general-refreshed`);
    expect(cookie).toContain(`${AUTH_COOKIE_NAMES.mentee}.0=mentee-refreshed-0`);
    expect(cookie).not.toContain("general-old");
    expect(cookie).not.toContain("mentee-old");
  });

  it("continues refreshing one group when the other group's getUser rejects", async () => {
    const { createAuthProxy } = await import("./proxy");
    const { createClient, records } = createMockFactory({
      general: async () => {
        throw new Error("general refresh failed");
      },
      mentee: async (record) => {
        await getSetAll(record)?.(
          [
            {
              name: AUTH_COOKIE_NAMES.mentee,
              value: "mentee-refreshed",
              options: { path: "/", maxAge: 3600 },
            },
          ],
          {},
        );
      },
    });
    const proxy = createAuthProxy({ createClient });

    const response = await proxy(
      requestWithCookies(
        `${AUTH_COOKIE_NAMES.general}=general-old; ${AUTH_COOKIE_NAMES.mentee}=mentee-old`,
      ),
    );

    expect(records).toHaveLength(2);
    expect(response.headers.get("x-middleware-next")).toBe("1");
    expect(response.cookies.getAll().map(({ name, value }) => ({ name, value }))).toEqual([
      { name: AUTH_COOKIE_NAMES.mentee, value: "mentee-refreshed" },
    ]);
    const cookie = finalRequestCookies(response);
    expect(cookie).toContain(`${AUTH_COOKIE_NAMES.mentee}=mentee-refreshed`);
    expect(cookie).toContain(`${AUTH_COOKIE_NAMES.general}=general-old`);
    expect(cookie).not.toContain("mentee-old");
  });

  it("applies writes from every client together to the final request and response", async () => {
    const { createAuthProxy } = await import("./proxy");
    const { createClient } = createMockFactory({
      general: async (record) => {
        await getSetAll(record)?.(
          [
            {
              name: AUTH_COOKIE_NAMES.general,
              value: "general-next",
              options: { path: "/", maxAge: 3600 },
            },
          ],
          { "Cache-Control": "private, no-store" },
        );
      },
      mentee: async (record) => {
        await getSetAll(record)?.(
          [
            {
              name: AUTH_COOKIE_NAMES.mentee,
              value: "mentee-next",
              options: { path: "/", maxAge: 3600 },
            },
          ],
          { "Cache-Control": "private, no-store" },
        );
      },
    });
    const proxy = createAuthProxy({ createClient });

    const response = await proxy(
      requestWithCookies(
        `${AUTH_COOKIE_NAMES.general}=general-first; ${AUTH_COOKIE_NAMES.mentee}=mentee-first`,
      ),
    );

    const cookie = finalRequestCookies(response);
    expect(cookie).toContain(`${AUTH_COOKIE_NAMES.general}=general-next`);
    expect(cookie).toContain(`${AUTH_COOKIE_NAMES.mentee}=mentee-next`);
    expect(response.cookies.getAll().map(({ name, value }) => ({ name, value }))).toEqual([
      { name: AUTH_COOKIE_NAMES.general, value: "general-next" },
      { name: AUTH_COOKIE_NAMES.mentee, value: "mentee-next" },
    ]);
    expect(response.headers.get("cache-control")).toContain("private");
  });

  it("clears stale chunks matching a group's own base prefix", async () => {
    const { createAuthProxy } = await import("./proxy");
    const { createClient, records } = createMockFactory({
      general: async (record) => {
        await getSetAll(record)?.(
          [
            {
              name: AUTH_COOKIE_NAMES.general,
              value: "general-fresh",
              options: { path: "/", maxAge: 3600 },
            },
          ],
          {},
        );
      },
    });
    const proxy = createAuthProxy({ createClient });

    const response = await proxy(
      requestWithCookies(
        `${AUTH_COOKIE_NAMES.general}.0=stale-zero; ${AUTH_COOKIE_NAMES.general}.1=stale-one; ${AUTH_COOKIE_NAMES.general}x=keep-me; ${AUTH_COOKIE_NAMES.mentee}.0=mentee-chunk`,
      ),
    );

    expect(records.map((record) => record.group)).toEqual(["general", "mentee"]);
    expect(response.cookies.getAll().map(({ name, value }) => ({ name, value }))).toEqual([
      { name: AUTH_COOKIE_NAMES.general, value: "general-fresh" },
      { name: `${AUTH_COOKIE_NAMES.general}.0`, value: "" },
      { name: `${AUTH_COOKIE_NAMES.general}.1`, value: "" },
    ]);

    const cookie = finalRequestCookies(response);
    expect(cookie).toContain(`${AUTH_COOKIE_NAMES.general}=general-fresh`);
    expect(cookie).not.toContain(`${AUTH_COOKIE_NAMES.general}.0=`);
    expect(cookie).not.toContain(`${AUTH_COOKIE_NAMES.general}.1=`);
    expect(cookie).toContain(`${AUTH_COOKIE_NAMES.general}x=keep-me`);
    expect(cookie).toContain(`${AUTH_COOKIE_NAMES.mentee}.0=mentee-chunk`);

    const setCookie = response.headers.get("set-cookie") ?? "";
    expect(setCookie).toMatch(new RegExp(`${AUTH_COOKIE_NAMES.general.replace(/[.*+?^${}()|[\\]\\\\]/g, "\\\\$&")}\\.0=;.*Max-Age=0`, "i"));
    expect(setCookie).not.toContain(`${AUTH_COOKIE_NAMES.mentee}.0=;`);
  });
});

describe("proxy matcher", () => {
  it("excludes Next assets and static files while matching auth, dashboard, account, and learn routes", async () => {
    const { config } = await import("../../proxy");
    const source = config.matcher[0];

    expect(typeof source).toBe("string");
    const matcher = new RegExp(`^${source}$`);

    for (const excluded of [
      "/_next/static/chunks/app.js",
      "/_next/image",
      "/favicon.ico",
      "/images/hero.png",
      "/images/icon.svg",
      "/fonts/inter.woff2",
      "/fonts/inter.ttf",
    ]) {
      expect(matcher.test(excluded), excluded).toBe(false);
    }

    for (const matched of [
      "/",
      "/login",
      "/register",
      "/forgot-password",
      "/reset-password",
      "/auth/callback",
      "/dashboard",
      "/account",
      "/learn",
      "/learn/bitcoin-fundamentals",
      "/learn/bitcoin-fundamentals/what-is-bitcoin",
    ]) {
      expect(matcher.test(matched), matched).toBe(true);
    }
  });
});
