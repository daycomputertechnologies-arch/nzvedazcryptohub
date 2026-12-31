import type { SupabaseClient } from "@supabase/supabase-js";
import { getLesson } from "@/content/learn";

export type DashboardData = {
  announcements: Array<{ id: string; title: string; body: string; publishedAt: string | null }>;
  progress: Array<{ courseSlug: string; lessonSlug: string }>;
  bookmarks: Array<{ courseSlug: string; lessonSlug: string; key: string }>;
  attempts: Array<{
    courseSlug: string;
    lessonSlug: string;
    score: number;
    total: number | null;
    createdAt: string | null;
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

export function parseLessonKey(key: string): { courseSlug: string; lessonSlug: string } {
  const separator = key.indexOf("/");
  if (separator === -1) return { courseSlug: "", lessonSlug: key };
  return {
    courseSlug: key.slice(0, separator),
    lessonSlug: key.slice(separator + 1),
  };
}

export function lessonKey(courseSlug: string, lessonSlug: string): string {
  return `${courseSlug}/${lessonSlug}`;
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
      .select("course_id, lesson_id, completed")
      .eq("user_id", userId)
      .eq("completed", true)
      .order("course_id", { ascending: true })
      .order("lesson_id", { ascending: true })
      .limit(50),
    client
      .from("bookmarks")
      .select("slug")
      .eq("user_id", userId)
      .order("slug", { ascending: true })
      .limit(20),
    client
      .from("quiz_attempts")
      .select("quiz_id, score, completed_at")
      .eq("user_id", userId)
      .order("completed_at", { ascending: false, nullsFirst: false })
      .order("quiz_id", { ascending: true })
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
      courseSlug: text(row.course_id),
      lessonSlug: text(row.lesson_id),
    })),
    bookmarks: rowsOf(bookmarks.data).map((row) => {
      const key = text(row.slug);
      const parsed = parseLessonKey(key);
      return {
        key,
        courseSlug: parsed.courseSlug,
        lessonSlug: parsed.lessonSlug,
      };
    }),
    attempts: rowsOf(attempts.data).map((row) => {
      const quizId = text(row.quiz_id);
      const parsed = parseLessonKey(quizId);
      const lesson = parsed.courseSlug
        ? getLesson(parsed.courseSlug, parsed.lessonSlug)
        : undefined;
      return {
        courseSlug: parsed.courseSlug,
        lessonSlug: parsed.lessonSlug,
        score: count(row.score),
        total: lesson?.quiz && lesson.quiz.length > 0 ? lesson.quiz.length : null,
        createdAt: nullableText(row.completed_at),
      };
    }),
  };
}
