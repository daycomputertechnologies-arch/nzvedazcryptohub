import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { createServerSupabaseClient } from "./server";
import {
  getVerifiedAccount,
  loadAccountSessions,
  loadVerifiedAccount,
  selectActiveAccount,
  type AccountSessions,
  type VerifiedAccount,
} from "./session";

vi.mock("./server", () => ({
  createServerSupabaseClient: vi.fn(),
}));

const mockedCreateServerClient = vi.mocked(createServerSupabaseClient);

function makeUser(overrides: Partial<User> = {}): User {
  return {
    id: "user-1",
    email: "ada@example.com",
    email_confirmed_at: "2026-01-01T00:00:00.000Z",
    confirmed_at: null,
    user_metadata: { full_name: "Metadata Ada" },
    app_metadata: {},
    aud: "authenticated",
    created_at: "2026-01-01T00:00:00.000Z",
    ...overrides,
  } as User;
}

type ProfileResult = {
  data: Record<string, unknown> | null;
  error: { message: string } | null;
};

function makeClient(options: {
  user?: User | null;
  authError?: { message: string } | null;
  profile?: ProfileResult;
} = {}) {
  const select = vi.fn();
  const eq = vi.fn();
  const maybeSingle = vi.fn(
    async (): Promise<ProfileResult> =>
      options.profile ?? { data: null, error: null },
  );
  const query = { select, eq, maybeSingle };
  select.mockReturnValue(query);
  eq.mockReturnValue(query);
  const getUser = vi.fn(async () => ({
    data: { user: options.user ?? null },
    error: options.authError ?? null,
  }));
  const from = vi.fn(() => query);
  const client = { auth: { getUser }, from } as unknown as SupabaseClient;
  return { client, from, getUser, select, eq, maybeSingle };
}

function account(group: "general" | "mentee"): VerifiedAccount {
  return {
    group,
    userId: `${group}-user`,
    email: `${group}@example.com`,
    fullName: group,
    marketingOptIn: false,
    welcomeEmailSentAt: null,
  };
}

function sessions(
  general: VerifiedAccount | null,
  mentee: VerifiedAccount | null,
): AccountSessions {
  return { general, mentee };
}

beforeEach(() => {
  mockedCreateServerClient.mockReset();
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("getVerifiedAccount", () => {
  it.each([
    ["getUser error", makeClient({ authError: { message: "network" } })],
    ["missing user", makeClient({ user: null })],
    ["missing email", makeClient({ user: makeUser({ email: undefined }) })],
    [
      "unverified user",
      makeClient({
        user: makeUser({
          email_confirmed_at: undefined,
          confirmed_at: undefined,
        }),
      }),
    ],
  ])("returns null for %s", async (_label, fixture) => {
    await expect(getVerifiedAccount(fixture.client, "general")).resolves.toBeNull();
    expect(fixture.from).not.toHaveBeenCalled();
  });

  it("accepts legacy confirmed_at", async () => {
    const fixture = makeClient({
      user: makeUser({
        email_confirmed_at: undefined,
        confirmed_at: "2026-01-01T00:00:00.000Z",
      }),
    });

    await expect(
      getVerifiedAccount(fixture.client, "mentee"),
    ).resolves.toMatchObject({
      group: "mentee",
      userId: "user-1",
      email: "ada@example.com",
    });
  });

  it("reads only the current user's profile fields", async () => {
    const fixture = makeClient({
      user: makeUser(),
      profile: {
        data: {
          full_name: "Profile Ada",
          marketing_opt_in: true,
          welcome_email_sent_at: "2026-01-02T00:00:00.000Z",
        },
        error: null,
      },
    });

    await expect(
      getVerifiedAccount(fixture.client, "general"),
    ).resolves.toEqual({
      group: "general",
      userId: "user-1",
      email: "ada@example.com",
      fullName: "Profile Ada",
      marketingOptIn: true,
      welcomeEmailSentAt: "2026-01-02T00:00:00.000Z",
    });
    expect(fixture.from).toHaveBeenCalledWith("profiles");
    expect(fixture.select).toHaveBeenCalledWith(
      "id, full_name, marketing_opt_in, welcome_email_sent_at",
    );
    expect(fixture.eq).toHaveBeenCalledWith("id", "user-1");
  });

  it("falls back to metadata, then email local part for full name", async () => {
    const fromMetadata = makeClient({
      user: makeUser({ user_metadata: { full_name: "  Metadata   Ada " } }),
    });
    await expect(
      getVerifiedAccount(fromMetadata.client, "general"),
    ).resolves.toMatchObject({ fullName: "Metadata Ada" });

    const fromEmail = makeClient({
      user: makeUser({
        email: "local.part@example.com",
        user_metadata: { full_name: "" },
      }),
    });
    await expect(
      getVerifiedAccount(fromEmail.client, "general"),
    ).resolves.toMatchObject({ fullName: "local.part" });
  });

  it("fails closed when the profile query errors", async () => {
    const fixture = makeClient({
      user: makeUser(),
      profile: { data: null, error: { message: "db unavailable" } },
    });

    await expect(
      getVerifiedAccount(fixture.client, "general"),
    ).resolves.toBeNull();
  });
});

describe("loadVerifiedAccount", () => {
  it("never creates a client without configuration", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_GENERAL_SUPABASE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_GENERAL_SUPABASE_ANON_KEY", "");
    vi.stubEnv("NEXT_PUBLIC_MENTEE_SUPABASE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_MENTEE_SUPABASE_ANON_KEY", "");

    await expect(loadVerifiedAccount("general")).resolves.toBeNull();
    expect(mockedCreateServerClient).not.toHaveBeenCalled();
  });

  it("loads a configured group through its server client", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://nzvedaz.test");
    vi.stubEnv("NEXT_PUBLIC_GENERAL_SUPABASE_URL", "https://general.test");
    vi.stubEnv("NEXT_PUBLIC_GENERAL_SUPABASE_ANON_KEY", "general-anon");
    const fixture = makeClient({ user: makeUser() });
    mockedCreateServerClient.mockResolvedValue(fixture.client);

    await expect(loadVerifiedAccount("general")).resolves.toMatchObject({
      group: "general",
      userId: "user-1",
    });
    expect(mockedCreateServerClient).toHaveBeenCalledWith("general");
  });
});

describe("selectActiveAccount and loadAccountSessions", () => {
  it("prefers Mentee when both groups are signed in", () => {
    expect(selectActiveAccount(sessions(account("general"), account("mentee")))).toEqual(
      account("mentee"),
    );
  });

  it("uses a lone General account when Mentee is absent", () => {
    expect(selectActiveAccount(sessions(account("general"), null))).toEqual(
      account("general"),
    );
    expect(selectActiveAccount(sessions(null, null))).toBeNull();
  });

  it("keeps the other valid session when one project fails", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://nzvedaz.test");
    vi.stubEnv("NEXT_PUBLIC_GENERAL_SUPABASE_URL", "https://general.test");
    vi.stubEnv("NEXT_PUBLIC_GENERAL_SUPABASE_ANON_KEY", "general-anon");
    vi.stubEnv("NEXT_PUBLIC_MENTEE_SUPABASE_URL", "https://mentee.test");
    vi.stubEnv("NEXT_PUBLIC_MENTEE_SUPABASE_ANON_KEY", "mentee-anon");
    const mentee = makeClient({
      user: makeUser({ id: "mentee-1", email: "mentee@example.com" }),
    });
    mockedCreateServerClient.mockImplementation(async (group) => {
      if (group === "general") throw new Error("general offline");
      return mentee.client;
    });

    const loaded = await loadAccountSessions();

    expect(loaded.general).toBeNull();
    expect(loaded.mentee).toMatchObject({
      group: "mentee",
      userId: "mentee-1",
    });
    expect(selectActiveAccount(loaded)?.group).toBe("mentee");
  });
});
