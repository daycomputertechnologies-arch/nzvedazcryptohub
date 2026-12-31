import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AccessBadge } from "@/components/education/AccessBadge";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { getCourse } from "@/content/learn";
import { buildAuthPageHref } from "@/lib/auth/urls";

type PageProps = { params: Promise<{ course: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { course: slug } = await params;
  const course = getCourse(slug);
  if (!course) return { title: "Course not found" };
  return { title: course.title, description: course.description };
}

export default async function CoursePage({ params }: PageProps) {
  const { course: slug } = await params;
  const course = getCourse(slug);
  if (!course) notFound();

  const totalMinutes = course.lessons.reduce((total, lesson) => total + lesson.estimatedMinutes, 0);

  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <nav aria-label="Breadcrumb" className="text-sm text-text-muted">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/learn" className="rounded-md transition hover:text-text">
              Learn
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-text-secondary">
            {course.title}
          </li>
        </ol>
      </nav>

      <header className="mt-6">
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-text-muted">
          {course.level} • {course.lessons.length} lessons • {totalMinutes} min
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-text sm:text-4xl">
          {course.title}
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-text-secondary">
          {course.description}
        </p>
      </header>

      <ol className="mt-10 space-y-3">
        {course.lessons.map((lesson, index) => (
          <li key={lesson.slug}>
            <Link
              href={`/learn/${course.slug}/${lesson.slug}`}
              className="flex min-h-11 flex-col gap-2 rounded-2xl border border-border bg-surface/70 p-5 transition hover:border-brand-blue/50 hover:bg-surface motion-safe:hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2 focus-visible:ring-offset-bg sm:flex-row sm:items-center sm:justify-between"
            >
              <span className="flex items-start gap-4">
                <span
                  aria-hidden="true"
                  className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border text-sm font-semibold tabular-nums text-text-secondary"
                >
                  {index + 1}
                </span>
                <span>
                  <span className="block font-semibold text-text">{lesson.title}</span>
                  <span className="mt-1 block text-sm text-text-secondary">{lesson.summary}</span>
                </span>
              </span>
              <span className="flex shrink-0 items-center gap-3 pl-12 sm:pl-0">
                <AccessBadge access={lesson.access} />
                <span className="text-xs text-text-muted">{lesson.estimatedMinutes} min</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>

      <div className="mt-10 rounded-2xl border border-border bg-surface/70 p-6">
        <p className="text-sm text-text-secondary">
          Mentees-only lessons need a verified Mentee account. Free public lessons stay open to everyone.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <ButtonLink href={buildAuthPageHref("/register", { group: "general" })}>Create General account</ButtonLink>
          <ButtonLink href={buildAuthPageHref("/login", { group: "mentee" })} variant="secondary">
            Mentee log in
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}
