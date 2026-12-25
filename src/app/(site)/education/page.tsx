import type { Metadata } from "next";
import { BookOpen, GraduationCap, Lock, UserCheck } from "lucide-react";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { learnCourses, toCourseSummary } from "@/content/learn";
import { CourseCard } from "@/components/education/CourseCard";

export const metadata: Metadata = {
  title: "Education",
  description:
    "Free beginner lessons in the NZVEDAZ Learn library, verified member resources and the paid NZVEDAZ Crypto Academy.",
};

const steps = [
  {
    icon: BookOpen,
    title: "Start with Learn",
    text: "Public lessons are open to everyone. Read the basics before you create an account.",
  },
  {
    icon: UserCheck,
    title: "Become a free member",
    text: "Verify your email to unlock member lessons, progress tracking, quizzes and bookmarks.",
  },
  {
    icon: Lock,
    title: "Join the Academy",
    text: "Advanced courses are available to enrolled members with an active entitlement.",
  },
] as const;

export default function EducationPage() {
  const preview = learnCourses.slice(0, 4).map(toCourseSummary);

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <SectionHeading
        eyebrow="Education"
        title="Learn Crypto. Go Further With the Academy."
        description="Plain-language lessons for beginners, then a structured path for verified members and enrolled Academy students."
        align="center"
      />
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <ButtonLink href="/learn">Browse Learn Courses</ButtonLink>
        <ButtonLink href="/academy" variant="secondary">
          Explore the Academy
        </ButtonLink>
      </div>

      <div className="mt-14 grid gap-4 md:grid-cols-3">
        {steps.map(({ icon: Icon, title, text }) => (
          <article key={title} className="rounded-2xl border border-border bg-surface/70 p-6">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand-gradient text-white">
              <Icon aria-hidden="true" className="h-5 w-5" />
            </span>
            <h2 className="mt-4 text-lg font-semibold text-text">{title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-text-secondary">{text}</p>
          </article>
        ))}
      </div>

      <section aria-labelledby="learn-preview-heading" className="mt-16">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-text-muted">
              Free library
            </p>
            <h2 id="learn-preview-heading" className="mt-2 text-2xl font-semibold tracking-tight text-text">
              Beginner Courses
            </h2>
          </div>
          <ButtonLink href="/learn" variant="ghost" size="sm">
            View all courses
          </ButtonLink>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {preview.map((course) => (
            <CourseCard key={course.slug} course={course} />
          ))}
        </div>
      </section>

      <section className="mt-16 rounded-3xl border border-border bg-surface/70 p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-gradient text-white">
              <GraduationCap aria-hidden="true" className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-xl font-semibold text-text">NZVEDAZ Crypto Academy</h2>
              <p className="mt-1 max-w-2xl text-sm text-text-secondary">
                Advanced courses, member resources and structured learning for enrolled students.
                The Academy catalogue launches with the account and entitlement system.
              </p>
            </div>
          </div>
          <ButtonLink href="/academy" variant="secondary">
            Academy details
          </ButtonLink>
        </div>
      </section>
    </div>
  );
}
