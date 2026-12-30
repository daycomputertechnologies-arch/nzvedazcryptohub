import type { Metadata } from "next";
import { CourseCard } from "@/components/education/CourseCard";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { learnCourses, toCourseSummary } from "@/content/learn";

export const metadata: Metadata = {
  title: "Learn",
  description:
    "Free, plain-language beginner courses on cryptocurrency, blockchain, Bitcoin, wallets, DeFi and markets.",
};

export default function LearnPage() {
  const courses = learnCourses.map(toCourseSummary);

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <SectionHeading
          eyebrow="Education"
          title="Learn Crypto From the Ground Up"
          description="Short, structured lessons with knowledge checks. Public lessons are open to everyone; Mentees-only lessons need a verified Mentee account."
        />
        <ButtonLink href="/education" variant="secondary">
          Education overview
        </ButtonLink>
      </div>

      {courses.length === 0 ? (
        <p role="status" className="mt-10 text-sm text-text-secondary">
          Courses are being prepared. Please check back shortly.
        </p>
      ) : (
        <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {courses.map((course) => (
            <CourseCard key={course.slug} course={course} />
          ))}
        </div>
      )}
    </div>
  );
}

