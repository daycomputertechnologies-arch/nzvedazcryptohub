import { Lock } from "lucide-react";
import { ButtonLink } from "@/components/ui/ButtonLink";

export function LessonGate({ courseTitle }: { courseTitle?: string }) {
  return (
    <div className="rounded-3xl border border-border bg-surface/70 p-6 sm:p-8">
      <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-surface-2 text-brand-teal">
        <Lock aria-hidden="true" className="h-5 w-5" />
      </span>
      <h2 className="mt-4 text-xl font-semibold text-text">Free members only</h2>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-text-secondary">
        Create a free NZVEDAZ account and verify your email to unlock this lesson
        {courseTitle ? ` in ${courseTitle}` : ""}, track your progress and save bookmarks.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <ButtonLink href="/register">Create free account</ButtonLink>
        <ButtonLink href="/login" variant="secondary">
          Log in
        </ButtonLink>
      </div>
    </div>
  );
}
