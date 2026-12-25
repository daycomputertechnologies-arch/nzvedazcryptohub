import Image from "next/image";
import { Check } from "lucide-react";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { SectionHeading } from "@/components/ui/SectionHeading";

const freeFeatures = [
  "8 beginner courses",
  "Short lessons with knowledge checks",
  "Progress tracking for free members",
];

const academyFeatures = [
  "Technical analysis and trading education",
  "Member dashboard and progress tracking",
  "Advanced resources for enrolled members",
];

const badgeClasses =
  "inline-flex w-fit items-center rounded-full border border-border bg-bg-elevated/70 px-3 py-1 text-xs font-medium text-text-secondary";

function FeatureList({ items }: { items: string[] }) {
  return (
    <ul className="mt-6 flex flex-col gap-2.5">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-2.5 text-sm leading-relaxed text-text-secondary">
          <Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-brand-teal" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export function EducationSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <SectionHeading
        eyebrow="02 — Education"
        title="Learn the Technology. Master the Market."
        description="Free public lessons for beginners, then a structured path for verified and enrolled members."
      />

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <article className="flex flex-col rounded-3xl border border-border bg-surface/70 p-6 sm:p-8">
          <span className={badgeClasses}>Free · Public</span>
          <h3 className="mt-5 text-2xl font-bold tracking-tight text-text">Learn Crypto From the Ground Up</h3>
          <p className="mt-3 text-sm leading-relaxed text-text-secondary sm:text-base">
            Start with free, plain-language lessons on cryptocurrency, blockchain, wallets and markets.
          </p>
          <FeatureList items={freeFeatures} />
          <div className="mt-8 pt-2">
            <ButtonLink href="/learn">Start Learning</ButtonLink>
          </div>
        </article>

        <article className="flex flex-col rounded-3xl border border-border bg-surface/70 p-6 sm:p-8">
          <span className={badgeClasses}>Members · Enrolled</span>
          <div className="mt-5 inline-flex w-fit rounded-2xl bg-white p-3">
            <Image
              src="/brand/academy-logo.png"
              alt=""
              width={1563}
              height={1563}
              sizes="64px"
              className="h-14 w-14 object-contain"
            />
          </div>
          <h3 className="mt-4 text-2xl font-bold tracking-tight text-text">NZVEDAZ Crypto Academy</h3>
          <p className="mt-3 text-sm leading-relaxed text-text-secondary sm:text-base">
            Go further with advanced education, member resources and structured learning.
          </p>
          <FeatureList items={academyFeatures} />
          <div className="mt-8 pt-2">
            <ButtonLink href="/academy" variant="secondary">
              Explore the Academy
            </ButtonLink>
          </div>
        </article>
      </div>
    </section>
  );
}
