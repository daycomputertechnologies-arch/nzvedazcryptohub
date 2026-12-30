import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { CoursesShop } from "@/components/shop/CoursesShop";

export const metadata: Metadata = {
  title: "Education",
  description:
    "Free beginner lessons in the NZVEDAZ Learn library, verified General account features, and the paid NZVEDAZ Crypto Academy for mentees.",
};

const steps = [
  {
    number: "01",
    title: "Start with Learn",
    text: "Work through free, plain-language lessons at your own pace. No account required.",
  },
  {
    number: "02",
    title: "Create a General account",
    text: "Verify your email to unlock account features like dashboard, progress tracking, quizzes and bookmarks.",
  },
  {
    number: "03",
    title: "Join the Academy",
    text: "Advanced Mentees-only courses are available to enrolled mentees with a verified Mentee account.",
  },
];

export default function EducationPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <SectionHeading
        eyebrow="Education"
        title="A clear path to crypto confidence"
        description="Plain-language lessons for beginners, then a structured path for verified General accounts and enrolled Academy mentees."
      />

      <div className="mt-12 grid gap-8 lg:grid-cols-3">
        {steps.map((step) => (
          <div key={step.number} className="rounded-2xl border border-border bg-surface p-6">
            <p className="text-xs font-semibold tracking-[0.18em] text-brand-teal">{step.number}</p>
            <h2 className="mt-3 text-lg font-semibold text-text">{step.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-text-secondary">{step.text}</p>
          </div>
        ))}
      </div>

      <div className="mt-14 grid gap-6 lg:grid-cols-2">
        <div className="flex h-full flex-col rounded-2xl border border-border bg-surface p-6 sm:p-7">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-text-muted">Learn</p>
          <h2 className="mt-3 text-2xl font-semibold text-text">Free beginner library</h2>
          <p className="mt-3 flex-1 text-sm leading-relaxed text-text-secondary">
            Plain-language courses on cryptocurrency and blockchain. Public lessons are open to
            everyone. Signed-in General accounts can use account features.
          </p>
          <div className="mt-6">
            <ButtonLink href="/learn">
              Browse courses <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </ButtonLink>
          </div>
        </div>

        <div className="flex h-full flex-col rounded-2xl border border-brand-teal/20 bg-surface p-6 sm:p-7">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-brand-teal">
            NZVEDAZ Crypto Academy
          </p>
          <h2 className="mt-3 text-2xl font-semibold text-text">Structured advanced path</h2>
          <p className="mt-3 flex-1 text-sm leading-relaxed text-text-secondary">
            The full eight-course curriculum. Advanced courses, mentee resources and structured
            learning for enrolled mentees.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <ButtonLink href="/academy">Explore the Academy</ButtonLink>
            <ButtonLink href="/register?group=mentee" variant="secondary">
              Register as mentee
            </ButtonLink>
          </div>
        </div>
      </div>

      <CoursesShop />
    </div>
  );
}
