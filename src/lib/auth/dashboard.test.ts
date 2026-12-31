import { describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { loadDashboardData, parseLessonKey } from "./dashboard";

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

  it("queries the actual Supabase columns for progress, bookmarks and attempts", async () => {
    const { client, tables } = setup();
    await loadDashboardData(client, "user-42");

    expect(callsFor("course_progress", tables.course_progress.calls, "select")).toEqual([
      ["course_id, lesson_id, completed"],
    ]);
    expect(callsFor("course_progress", tables.course_progress.calls, "eq")).toEqual([
      ["user_id", "user-42"],
      ["completed", true],
    ]);
    expect(callsFor("course_progress", tables.course_progress.calls, "order")).toEqual([
      ["course_id", { ascending: true }],
      ["lesson_id", { ascending: true }],
    ]);

    expect(callsFor("bookmarks", tables.bookmarks.calls, "select")).toEqual([["slug"]]);
    expect(callsFor("bookmarks", tables.bookmarks.calls, "eq")).toEqual([["user_id", "user-42"]]);
    expect(callsFor("bookmarks", tables.bookmarks.calls, "order")).toEqual([
      ["slug", { ascending: true }],
    ]);

    expect(callsFor("quiz_attempts", tables.quiz_attempts.calls, "select")).toEqual([
      ["quiz_id, score, completed_at"],
    ]);
    expect(callsFor("quiz_attempts", tables.quiz_attempts.calls, "eq")).toEqual([
      ["user_id", "user-42"],
    ]);
    expect(callsFor("quiz_attempts", tables.quiz_attempts.calls, "order")).toEqual([
      ["completed_at", { ascending: false, nullsFirst: false }],
      ["quiz_id", { ascending: true }],
    ]);
  });

  it("maps the stored rows into the dashboard model", async () => {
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
            course_id: "bitcoin-fundamentals",
            lesson_id: "what-is-bitcoin",
            completed: true,
          },
        ],
        error: null,
      },
      bookmarks: {
        data: [{ slug: "bitcoin-fundamentals/wallets" }],
        error: null,
      },
      quiz_attempts: {
        data: [
          {
            quiz_id: "bitcoin-fundamentals/what-is-bitcoin",
            score: 3,
            completed_at: "2026-12-04T10:00:00.000Z",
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
        },
      ],
      bookmarks: [
        {
          key: "bitcoin-fundamentals/wallets",
          courseSlug: "bitcoin-fundamentals",
          lessonSlug: "wallets",
        },
      ],
      attempts: [
        {
          courseSlug: "bitcoin-fundamentals",
          lessonSlug: "what-is-bitcoin",
          score: 3,
          total: 1,
          createdAt: "2026-12-04T10:00:00.000Z",
        },
      ],
    });
  });

  it("derives quiz totals from local lesson content when a matching quiz exists", async () => {
    const { client } = setup({
      quiz_attempts: {
        data: [
          {
            quiz_id: "bitcoin-fundamentals/what-is-bitcoin",
            score: 2,
            completed_at: "2026-12-04T10:00:00.000Z",
          },
        ],
        error: null,
      },
    });

    const data = await loadDashboardData(client, "user-1");
    expect(data.attempts[0]).toMatchObject({
      courseSlug: "bitcoin-fundamentals",
      lessonSlug: "what-is-bitcoin",
      score: 2,
      total: 1,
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

describe("parseLessonKey", () => {
  it("splits course and lesson keys and handles bare slugs", () => {
    expect(parseLessonKey("course/lesson")).toEqual({
      courseSlug: "course",
      lessonSlug: "lesson",
    });
    expect(parseLessonKey("bare-slug")).toEqual({ courseSlug: "", lessonSlug: "bare-slug" });
  });
});
