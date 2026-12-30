import { Lock } from "lucide-react";
import { ButtonLink } from "@/components/ui/ButtonLink";
import type { LessonGateVariant } from "@/lib/auth/access";
import { buildAuthPageHref } from "@/lib/auth/urls";

export type { LessonGateVariant };

export function LessonGate({
  courseTitle,
  variant,
}: {
  courseTitle?: string;
  variant: LessonGateVariant;
}) {
  const title = variant === "unavailable" ? "Accounts unavailable" : "Mentees only";

  const body =
    variant === "unavailable"
      ? "Mentee accounts are temporarily unavailable. Please try again shortly."
      : variant === "general"
        ? `This lesson${courseTitle ? ` in ${courseTitle}` : ""} is for paid Academy mentees. Your verified General account stays active, but General access is separate and does not include Mentees-only lessons.`
        : `Mentees-only lessons require a verified Mentee account. Log in as a Mentee to unlock this lesson${courseTitle ? ` in ${courseTitle}` : ""}. A General account does not unlock Mentees-only lessons.`;

  return (
    <div className="rounded-3xl border border-border bg-surface/70 p-6 sm:p-8">
      <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-surface-2 text-brand-teal">
        <Lock aria-hidden="true" className="h-5 w-5" />
      </span>
      <h2 className="mt-4 text-xl font-semibold text-text">{title}</h2>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-text-secondary">{body}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        {variant === "unavailable" ? (
          <ButtonLink href="/education" variant="secondary">
            Back to Education
          </ButtonLink>
        ) : (
          <>
            <ButtonLink href={buildAuthPageHref("/login", { group: "mentee" })}>
              Mentee log in
            </ButtonLink>
            <ButtonLink href={buildAuthPageHref("/register", { group: "mentee" })} variant="secondary">
              Register as mentee
            </ButtonLink>
          </>
        )}
      </div>
    </div>
  );
}
