import Link from "next/link";
import { Clock, Layers } from "lucide-react";
import type { CourseSummary } from "@/content/learn/types";

export function CourseCard({ course }: { course: CourseSummary }) {
  return (
    <article className="flex flex-col rounded-2xl border border-border bg-surface/70 p-6 transition hover:border-brand-blue/50 hover:bg-surface motion-safe:hover:-translate-y-0.5">
      <p className="text-xs font-medium uppercase tracking-[0.18em] text-text-muted">
        {course.level}
      </p>
      <h3 className="mt-2 text-lg font-semibold text-text">
        <Link
          href={`/learn/${course.slug}`}
          className="rounded-md transition hover:text-brand-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
        >
          {course.title}
        </Link>
      </h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-text-secondary">
        {course.description}
      </p>
      <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-muted">
        <span className="inline-flex items-center gap-1.5">
          <Layers aria-hidden="true" className="h-3.5 w-3.5" />
          {course.lessonCount} lessons
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Clock aria-hidden="true" className="h-3.5 w-3.5" />
          {course.totalMinutes} min
        </span>
        <span>{course.publicLessonCount} free to read</span>
      </p>
    </article>
  );
}
