import type { ReactNode } from "react";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function PolicyPage({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <SectionHeading eyebrow="Legal" title={title} description={description} />
      <p className="mt-4 text-xs font-medium uppercase tracking-[0.18em] text-warning">
        Draft for owner and legal review · December 2026
      </p>
      <div className="mt-8 space-y-6 text-sm leading-relaxed text-text-secondary [&_a]:text-brand-blue [&_a]:underline [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-text [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-1.5">
        {children}
      </div>
      <p className="mt-10 text-xs text-text-muted">
        Questions? Email{" "}
        <a href="mailto:enquiries@nzvedazcryptohub.io" className="text-brand-blue underline">
          enquiries@nzvedazcryptohub.io
        </a>
        .
      </p>
    </div>
  );
}
