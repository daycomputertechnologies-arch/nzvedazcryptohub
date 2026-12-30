import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AccessBadge } from "@/components/education/AccessBadge";
import { LessonContent } from "@/components/education/LessonContent";
import { LessonGate } from "@/components/education/LessonGate";
import { Quiz } from "@/components/education/Quiz";
import { LessonActions } from "@/components/education/LessonActions";
import { getCourse, getLesson, getLessonNeighbours } from "@/content/learn";
import { resolveLessonAccess } from "@/lib/auth/access";
import { isAuthConfigured } from "@/lib/auth/groups";
import { loadAccountSessions } from "@/lib/auth/session";
import { cn } from "@/lib/utils";

type PageProps = { params: Promise<{ course: string; lesson: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { course: courseSlug, lesson: lessonSlug } = await params;
  const lesson = getLesson(courseSlug, lessonSlug);
  if (!lesson) return { title: "Lesson not found" };
  return { title: lesson.title, description: lesson.summary };
}

const navLinkClasses =
  "inline-flex min-h-11 items-center rounded-xl border border-border bg-surface px-4 text-sm font-medium text-text transition hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2 focus-visible:ring-offset-bg";

export default async function LessonPage({ params }: PageProps) {
  const { course: courseSlug, lesson: lessonSlug } = await params;
  const course = getCourse(courseSlug);
  if (!course) notFound();
  const lesson = getLesson(courseSlug, lessonSlug);
  if (!lesson) notFound();

  const sessions = await loadAccountSessions();
  const access = resolveLessonAccess(lesson.access, sessions, isAuthConfigured("mentee"));
  const { previous, next } = getLessonNeighbours(course, lesson.slug);

  return (
    <article className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <nav aria-label="Breadcrumb" className="text-sm text-text-muted">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/learn" className="rounded-md transition hover:text-text">
              Learn
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href={`/learn/${course.slug}`} className="rounded-md transition hover:text-text">
              {course.title}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-text-secondary">
            {lesson.title}
          </li>
        </ol>
      </nav>

      <header className="mt-6">
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-text-muted">
          {course.title}
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-text sm:text-4xl">
          {lesson.title}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-text-secondary">{lesson.summary}</p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <AccessBadge access={lesson.access} />
          <span className="text-xs text-text-muted">{lesson.estimatedMinutes} min read</span>
        </div>
      </header>

      <div className="mt-10">
        {access === "allow" ? (
          <>
            <LessonContent blocks={lesson.blocks} />
            {lesson.quiz && lesson.quiz.length > 0 ? <Quiz questions={lesson.quiz} /> : null}
            <LessonActions
              courseId={course.slug}
              lessonId={lesson.slug}
              quizId={lesson.quiz && lesson.quiz.length > 0 ? `${course.slug}/${lesson.slug}` : undefined}
              quizQuestionCount={lesson.quiz?.length ?? 0}
            />
          </>
        ) : (
          <LessonGate courseTitle={course.title} variant={access} />
        )}
      </div>

      <nav aria-label="Lesson navigation" className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6">
        {previous ? (
          <Link href={`/learn/${course.slug}/${previous.slug}`} className={navLinkClasses}>
            ← {previous.title}
          </Link>
        ) : (
          <Link href={`/learn/${course.slug}`} className={navLinkClasses}>
            ← Course overview
          </Link>
        )}
        {next ? (
          <Link
            href={`/learn/${course.slug}/${next.slug}`}
            className={cn(navLinkClasses, "ml-auto")}
          >
            {next.title} →
          </Link>
        ) : (
          <Link href="/learn" className={cn(navLinkClasses, "ml-auto")}>
            All courses →
          </Link>
        )}
      </nav>
    </article>
  );
}



