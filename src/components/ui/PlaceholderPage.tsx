import { ButtonLink } from "@/components/ui/ButtonLink";

type PlaceholderPageProps = {
  title: string;
  description: string;
  phase: string;
};

export function PlaceholderPage({ title, description, phase }: PlaceholderPageProps) {
  return (
    <section className="mx-auto max-w-3xl px-6 py-24 sm:py-32">
      <span className="inline-flex items-center rounded-full border border-warning/40 bg-warning/10 px-3 py-1 text-xs font-medium uppercase tracking-[0.18em] text-warning">
        Section preview
      </span>
      <h1 className="mt-6 text-4xl font-bold tracking-tight text-text sm:text-5xl">{title}</h1>
      <p className="mt-5 text-lg leading-relaxed text-text-secondary">{description}</p>
      <p className="mt-4 text-sm text-text-muted">Launching in {phase}.</p>
      <div className="mt-10">
        <ButtonLink href="/" variant="secondary">
          Back to homepage
        </ButtonLink>
      </div>
    </section>
  );
}
