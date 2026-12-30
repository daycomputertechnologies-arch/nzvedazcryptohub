"use client";

import { useState, useTransition } from "react";
import { markLessonCompleteAction, saveQuizAttemptAction, toggleBookmarkAction } from "@/lib/learn/actions";

export function LessonActions({
  courseId,
  lessonId,
  quizId,
  quizQuestionCount,
}: {
  courseId: string;
  lessonId: string;
  quizId?: string;
  quizQuestionCount?: number;
}) {
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const run = (fn: () => Promise<{ ok: boolean; message: string }>) => {
    setMessage(null);
    startTransition(async () => {
      const res = await fn();
      setMessage(res.message);
    });
  };

  return (
    <div className="mt-8 rounded-2xl border border-border bg-surface/70 p-5">
      <h2 className="text-sm font-semibold uppercase tracking-[0.18em] text-text-muted">Your progress</h2>
      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          disabled={pending}
          onClick={() => run(() => markLessonCompleteAction(courseId, lessonId))}
          className="rounded-lg bg-gradient-to-r from-brand-blue to-brand-teal px-4 py-2 text-sm font-medium text-bg disabled:opacity-60"
        >
          Mark lesson complete
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={() => run(() => toggleBookmarkAction(courseId, lessonId))}
          className="rounded-lg border border-border bg-surface-2 px-4 py-2 text-sm font-medium text-text disabled:opacity-60"
        >
          Toggle bookmark
        </button>
        {quizId ? (
          <button
            type="button"
            disabled={pending}
            onClick={() => {
              const raw = window.prompt(`Enter quiz score (0-${quizQuestionCount ?? 0}):`, String(quizQuestionCount ?? 0));
              if (raw === null) return;
              const score = Number(raw);
              if (!Number.isFinite(score) || score < 0) { setMessage("Enter a valid score."); return; }
              run(() =>
                saveQuizAttemptAction(courseId, lessonId, score, quizQuestionCount ?? 0),
              );
            }}
            className="rounded-lg border border-border bg-surface-2 px-4 py-2 text-sm font-medium text-text disabled:opacity-60"
          >
            Save quiz score
          </button>
        ) : null}
      </div>
      {message ? <p role="status" className="mt-3 text-sm text-text-secondary">{message}</p> : null}
    </div>
  );
}
