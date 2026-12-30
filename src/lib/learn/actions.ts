"use server";

import { revalidatePath } from "next/cache";
import { getLesson } from "@/content/learn";
import { resolveLessonAccess } from "@/lib/auth/access";
import { isAuthConfigured } from "@/lib/auth/groups";
import { createServerSupabaseClient } from "@/lib/auth/server";
import { loadAccountSessions, selectActiveAccount } from "@/lib/auth/session";

export type SaveResult = { ok: boolean; message: string };

async function getActiveClientForLesson(courseSlug: string, lessonSlug: string) {
  const lesson = getLesson(courseSlug, lessonSlug);
  if (!lesson) return null;
  const sessions = await loadAccountSessions();
  const active = selectActiveAccount(sessions);
  if (!active) return null;
  if (resolveLessonAccess(lesson.access, sessions, isAuthConfigured("mentee")) !== "allow") {
    return null;
  }
  try {
    const client = await createServerSupabaseClient(active.group);
    return { active, client };
  } catch {
    return null;
  }
}

export async function markLessonCompleteAction(courseId: string, lessonId: string): Promise<SaveResult> {
  const ctx = await getActiveClientForLesson(courseId, lessonId);
  if (!ctx) {
    return { ok: false, message: "Sign in with an account that can access this lesson to track progress." };
  }
  try {
    const { error } = await ctx.client.from("course_progress").upsert(
      {
        user_id: ctx.active.userId,
        course_slug: courseId,
        lesson_slug: lessonId,
        completed_at: new Date().toISOString(),
      },
      { onConflict: "user_id,course_slug,lesson_slug" },
    );
    if (error) return { ok: false, message: "Could not save progress. Try again." };
  } catch {
    return { ok: false, message: "Could not save progress. Try again." };
  }
  revalidatePath("/dashboard");
  revalidatePath(`/learn/${courseId}/${lessonId}`);
  return { ok: true, message: "Lesson marked complete." };
}

export async function toggleBookmarkAction(
  courseSlug: string,
  lessonSlug: string,
): Promise<SaveResult> {
  const ctx = await getActiveClientForLesson(courseSlug, lessonSlug);
  if (!ctx) {
    return { ok: false, message: "Sign in with an account that can access this lesson to save bookmarks." };
  }
  try {
    const existing = await ctx.client
      .from("bookmarks")
      .select("course_slug, lesson_slug")
      .eq("user_id", ctx.active.userId)
      .eq("course_slug", courseSlug)
      .eq("lesson_slug", lessonSlug)
      .maybeSingle();
    if (existing.error) return { ok: false, message: "Could not update bookmark. Try again." };
    if (existing.data) {
      const { error } = await ctx.client
        .from("bookmarks")
        .delete()
        .eq("user_id", ctx.active.userId)
        .eq("course_slug", courseSlug)
        .eq("lesson_slug", lessonSlug);
      if (error) return { ok: false, message: "Could not remove bookmark. Try again." };
      revalidatePath("/dashboard");
      revalidatePath(`/learn/${courseSlug}/${lessonSlug}`);
      return { ok: true, message: "Bookmark removed." };
    }
    const { error } = await ctx.client.from("bookmarks").insert({
      user_id: ctx.active.userId,
      course_slug: courseSlug,
      lesson_slug: lessonSlug,
    });
    if (error) return { ok: false, message: "Could not save bookmark. Try again." };
  } catch {
    return { ok: false, message: "Could not update bookmark. Try again." };
  }
  revalidatePath("/dashboard");
  revalidatePath(`/learn/${courseSlug}/${lessonSlug}`);
  return { ok: true, message: "Bookmark saved." };
}

export async function saveQuizAttemptAction(
  courseSlug: string,
  lessonSlug: string,
  score: number,
  total: number,
): Promise<SaveResult> {
  if (
    !Number.isInteger(score) ||
    !Number.isInteger(total) ||
    total < 1 ||
    score < 0 ||
    score > total
  ) {
    return { ok: false, message: "Enter a valid quiz score." };
  }
  const ctx = await getActiveClientForLesson(courseSlug, lessonSlug);
  if (!ctx) {
    return { ok: false, message: "Sign in with an account that can access this lesson to save quiz results." };
  }
  try {
    const { error } = await ctx.client.from("quiz_attempts").insert({
      user_id: ctx.active.userId,
      course_slug: courseSlug,
      lesson_slug: lessonSlug,
      score,
      total,
    });
    if (error) return { ok: false, message: "Could not save quiz result. Try again." };
  } catch {
    return { ok: false, message: "Could not save quiz result. Try again." };
  }
  revalidatePath("/dashboard");
  revalidatePath(`/learn/${courseSlug}/${lessonSlug}`);
  return { ok: true, message: "Quiz result saved." };
}
