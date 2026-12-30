import type { SupabaseClient } from "@supabase/supabase-js";

export type DashboardData = {
  announcements: Array<{ id: string; title: string; body: string; publishedAt: string | null }>;
  progress: Array<{ courseSlug: string; lessonSlug: string; completedAt: string | null }>;
  bookmarks: Array<{ courseSlug: string; lessonSlug: string; createdAt: string }>;
  attempts: Array<{
    courseSlug: string;
    lessonSlug: string;
    score: number;
    total: number;
    createdAt: string;
  }>;
};

type Row = Record<string, unknown>;

function rowsOf(value: unknown): Row[] {
  return Array.isArray(value) ? (value as Row[]) : [];
}

function text(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function nullableText(value: unknown): string | null {
  return typeof value === "string" ? value : null;
}

function count(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

export async function loadDashboardData(
  client: SupabaseClient,
  userId: string,
): Promise<DashboardData> {
  const nowIso = new Date().toISOString();

  const [announcements, progress, bookmarks, attempts] = await Promise.all([
    client
      .from("announcements")
      .select("id, title, body, published_at")
      .not("published_at", "is", null)
      .lte("published_at", nowIso)
      .order("published_at", { ascending: false })
      .order("id", { ascending: true })
      .limit(10),
    client
      .from("course_progress")
      .select("course_slug, lesson_slug, completed_at")
      .eq("user_id", userId)
      .order("completed_at", { ascending: false })
      .order("course_slug", { ascending: true })
      .order("lesson_slug", { ascending: true })
      .limit(20),
    client
      .from("bookmarks")
      .select("course_slug, lesson_slug, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .order("course_slug", { ascending: true })
      .order("lesson_slug", { ascending: true })
      .limit(20),
    client
      .from("quiz_attempts")
      .select("course_slug, lesson_slug, score, total, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .limit(10),
  ]);

  for (const result of [announcements, progress, bookmarks, attempts]) {
    if (result.error) {
      throw new Error(result.error.message || "Could not load dashboard data.");
    }
  }

  return {
    announcements: rowsOf(announcements.data).map((row) => ({
      id: text(row.id),
      title: text(row.title),
      body: text(row.body),
      publishedAt: nullableText(row.published_at),
    })),
    progress: rowsOf(progress.data).map((row) => ({
      courseSlug: text(row.course_slug),
      lessonSlug: text(row.lesson_slug),
      completedAt: nullableText(row.completed_at),
    })),
    bookmarks: rowsOf(bookmarks.data).map((row) => ({
      courseSlug: text(row.course_slug),
      lessonSlug: text(row.lesson_slug),
      createdAt: text(row.created_at),
    })),
    attempts: rowsOf(attempts.data).map((row) => ({
      courseSlug: text(row.course_slug),
      lessonSlug: text(row.lesson_slug),
      score: count(row.score),
      total: count(row.total),
      createdAt: text(row.created_at),
    })),
  };
}
