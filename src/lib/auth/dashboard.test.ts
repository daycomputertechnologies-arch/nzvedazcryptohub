import { describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { loadDashboardData } from "./dashboard";

type Table = "announcements" | "course_progress" | "bookmarks" | "quiz_attempts";
type QueryResult = { data: unknown; error: { message: string } | null };
type QueryCall = { method: string; args: unknown[] };

function makeBuilder(result: QueryResult) {
  const calls: QueryCall[] = [];
  const builder: Record<string, unknown> = {};
  for (const method of ["select", "not", "lte", "eq", "order", "limit"]) {
    builder[method] = vi.fn((...args: unknown[]) => {
      calls.push({ method, args });
      return builder;
    });
  }
  builder.then = (
    onFulfilled: (value: QueryResult) => unknown,
    onRejected?: (reason: unknown) => unknown,
  ) => Promise.resolve(result).then(onFulfilled, onRejected);
  return { builder, calls };
}

function setup(results: Partial<Record<Table, QueryResult>> = {}) {
  const defaults: Record<Table, QueryResult> = {
    announcements: { data: [], error: null },
    course_progress: { data: [], error: null },
    bookmarks: { data: [], error: null },
    quiz_attempts: { data: [], error: null },
  };
  const tables = {} as Record<Table, ReturnType<typeof makeBuilder>>;
  for (const table of Object.keys(defaults) as Table[]) {
    tables[table] = makeBuilder(results[table] ?? defaults[table]);
  }
  const from = vi.fn((table: Table) => tables[table].builder);
  const client = { from } as unknown as SupabaseClient;
  return { client, from, tables };
}

function callsFor(table: Table, calls: QueryCall[], method: string) {
  return calls.filter((call) => call.method === method).map((call) => call.args);
}

describe("loadDashboardData", () => {
  it("filters announcements to published rows no later than now and orders deterministically", async () => {
    const { client, tables } = setup();
    const before = new Date().toISOString();
    await loadDashboardData(client, "user-1");
    const after = new Date().toISOString();

    const calls = tables.announcements.calls;
    expect(callsFor("announcements", calls, "select")).toEqual([
      ["id, title, body, published_at"],
    ]);
    expect(callsFor("announcements", calls, "not")).toEqual([["published_at", "is", null]]);
    const lte = callsFor("announcements", calls, "lte");
    expect(lte).toHaveLength(1);
    expect(lte[0]?.[0]).toBe("published_at");
    const cutoff = lte[0]?.[1];
    expect(typeof cutoff).toBe("string");
    expect(String(cutoff) >= before).toBe(true);
    expect(String(cutoff) <= after).toBe(true);
    expect(callsFor("announcements", calls, "order")).toEqual([
      ["published_at", { ascending: false }],
      ["id", { ascending: true }],
    ]);
    expect(callsFor("announcements", calls, "limit")).toEqual([[10]]);
  });

  it("scopes progress, bookmarks and attempts to the authenticated user with deterministic ordering", async () => {
    const { client, tables } = setup();
    await loadDashboardData(client, "user-42");

    expect(callsFor("course_progress", tables.course_progress.calls, "select")).toEqual([
      ["course_slug, lesson_slug, completed_at"],
    ]);
    expect(callsFor("course_progress", tables.course_progress.calls, "eq")).toEqual([
      ["user_id", "user-42"],
    ]);
    expect(callsFor("course_progress", tables.course_progress.calls, "order")).toEqual([
      ["completed_at", { ascending: false }],
      ["course_slug", { ascending: true }],
      ["lesson_slug", { ascending: true }],
    ]);

    expect(callsFor("bookmarks", tables.bookmarks.calls, "select")).toEqual([
      ["course_slug, lesson_slug, created_at"],
    ]);
    expect(callsFor("bookmarks", tables.bookmarks.calls, "eq")).toEqual([["user_id", "user-42"]]);
    expect(callsFor("bookmarks", tables.bookmarks.calls, "order")).toEqual([
      ["created_at", { ascending: false }],
      ["course_slug", { ascending: true }],
      ["lesson_slug", { ascending: true }],
    ]);

    expect(callsFor("quiz_attempts", tables.quiz_attempts.calls, "select")).toEqual([
      ["course_slug, lesson_slug, score, total, created_at"],
    ]);
    expect(callsFor("quiz_attempts", tables.quiz_attempts.calls, "eq")).toEqual([
      ["user_id", "user-42"],
    ]);
    expect(callsFor("quiz_attempts", tables.quiz_attempts.calls, "order")).toEqual([
      ["created_at", { ascending: false }],
      ["id", { ascending: false }],
    ]);
  });

  it("maps the expected fields into the dashboard model", async () => {
    const { client } = setup({
      announcements: {
        data: [
          {
            id: "a1",
            title: "Welcome",
            body: "Hello mentees",
            published_at: "2026-12-01T10:00:00.000Z",
          },
        ],
        error: null,
      },
      course_progress: {
        data: [
          {
            course_slug: "bitcoin-fundamentals",
            lesson_slug: "what-is-bitcoin",
            completed_at: "2026-12-02T10:00:00.000Z",
          },
        ],
        error: null,
      },
      bookmarks: {
        data: [
          {
            course_slug: "bitcoin-fundamentals",
            lesson_slug: "wallets",
            created_at: "2026-12-03T10:00:00.000Z",
          },
        ],
        error: null,
      },
      quiz_attempts: {
        data: [
          {
            course_slug: "bitcoin-fundamentals",
            lesson_slug: "what-is-bitcoin",
            score: 3,
            total: 5,
            created_at: "2026-12-04T10:00:00.000Z",
          },
        ],
        error: null,
      },
    });

    await expect(loadDashboardData(client, "user-1")).resolves.toEqual({
      announcements: [
        {
          id: "a1",
          title: "Welcome",
          body: "Hello mentees",
          publishedAt: "2026-12-01T10:00:00.000Z",
        },
      ],
      progress: [
        {
          courseSlug: "bitcoin-fundamentals",
          lessonSlug: "what-is-bitcoin",
          completedAt: "2026-12-02T10:00:00.000Z",
        },
      ],
      bookmarks: [
        {
          courseSlug: "bitcoin-fundamentals",
          lessonSlug: "wallets",
          createdAt: "2026-12-03T10:00:00.000Z",
        },
      ],
      attempts: [
        {
          courseSlug: "bitcoin-fundamentals",
          lessonSlug: "what-is-bitcoin",
          score: 3,
          total: 5,
          createdAt: "2026-12-04T10:00:00.000Z",
        },
      ],
    });
  });

  it("returns empty arrays for empty datasets", async () => {
    const { client } = setup({
      announcements: { data: null, error: null },
      course_progress: { data: null, error: null },
      bookmarks: { data: null, error: null },
      quiz_attempts: { data: null, error: null },
    });
    await expect(loadDashboardData(client, "user-1")).resolves.toEqual({
      announcements: [],
      progress: [],
      bookmarks: [],
      attempts: [],
    });
  });

  it("propagates query errors instead of returning partial data", async () => {
    const { client } = setup({
      bookmarks: { data: null, error: { message: "bookmarks unavailable" } },
    });
    await expect(loadDashboardData(client, "user-1")).rejects.toThrow("bookmarks unavailable");
  });
});
