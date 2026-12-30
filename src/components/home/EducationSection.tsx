import Link from "next/link";
import { ArrowRight, BookOpen, GraduationCap } from "lucide-react";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { SectionHeading } from "@/components/ui/SectionHeading";

const learnItems = [
  "Beginner-friendly crypto and blockchain lessons",
  "Free public lessons with no account required",
  "Progress tracking for signed-in accounts",
];

const academyItems = [
  "Structured advanced courses",
  "Account dashboard and progress tracking",
  "Advanced resources for enrolled mentees",
];

const cardClasses =
  "flex h-full flex-col rounded-2xl border border-border bg-surface p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-blue/30 hover:shadow-lg hover:shadow-brand-blue/10 sm:p-7";

const badgeClasses =
  "inline-flex items-center rounded-full border border-border bg-surface-2 px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.14em] text-text-muted";

const bulletClasses = "relative pl-4 text-sm leading-relaxed text-text-secondary before:absolute before:left-0 before:top-2 before:h-1 before:w-1 before:rounded-full before:bg-brand-teal";

export function EducationSection() {
  return (
    <section aria-labelledby="education-heading" className="bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <SectionHeading
          eyebrow="Education"
          title="Learn crypto. Then go deeper."
          description="Free public lessons for beginners, then a structured path for verified General accounts and enrolled Academy mentees."
        />

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <Link href="/learn" className={cardClasses} aria-label="Explore the Learn library">
            <div className="flex items-start justify-between gap-4">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-surface-2 text-brand-teal">
                <BookOpen aria-hidden="true" className="h-5 w-5" />
              </span>
              <span className={badgeClasses}>Public · Free</span>
            </div>
            <h3 className="mt-5 text-xl font-semibold text-text">Learn</h3>
            <p className="mt-2 text-sm leading-relaxed text-text-secondary">
              Plain-language lessons that help you understand crypto safely, from first wallet to everyday confidence.
            </p>
            <ul className="mt-5 flex-1 space-y-2.5">
              {learnItems.map((item) => (
                <li key={item} className={bulletClasses}>
                  {item}
                </li>
              ))}
            </ul>
            <span className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-brand-teal">
              Explore Learn <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </span>
          </Link>

          <Link href="/academy" className={cardClasses} aria-label="Explore the NZVEDAZ Crypto Academy">
            <div className="flex items-start justify-between gap-4">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-surface-2 text-brand-teal">
                <GraduationCap aria-hidden="true" className="h-5 w-5" />
              </span>
              <span className={badgeClasses}>Mentees · Enrolled</span>
            </div>
            <h3 className="mt-5 text-xl font-semibold text-text">NZVEDAZ Crypto Academy</h3>
            <p className="mt-2 text-sm leading-relaxed text-text-secondary">
              Go further with advanced education, mentee resources and structured learning.
            </p>
            <ul className="mt-5 flex-1 space-y-2.5">
              {academyItems.map((item) => (
                <li key={item} className={bulletClasses}>
                  {item}
                </li>
              ))}
            </ul>
            <span className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-brand-teal">
              Explore Academy <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </span>
          </Link>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href="/learn">Start learning</ButtonLink>
          <ButtonLink href="/education" variant="secondary">
            How it works
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
