import Image from "next/image";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/ButtonLink";

const signalChips = ["Markets", "News", "Education"];

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-0 h-96 w-96 rounded-full bg-brand-blue/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-brand-teal/15 blur-3xl"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:px-8 lg:py-24">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.18em] text-text-muted">
            African-rooted. Globally connected.
          </p>
          <h1 className="mt-4 text-4xl font-bold leading-[1.08] tracking-tight text-text sm:text-5xl lg:text-6xl">
            Understand Crypto.{" "}
            <span className="bg-gradient-to-r from-brand-blue to-brand-teal bg-clip-text text-transparent">
              Navigate Blockchain.
            </span>{" "}
            Build the Future.
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-text-secondary sm:text-lg">
            NZVEDAZ Crypto Hub brings together cryptocurrency intelligence, blockchain education, market insights and
            ecosystem developments to help people understand and participate in the evolving digital economy.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <ButtonLink href="/markets">Explore Markets</ButtonLink>
            <ButtonLink href="/learn" variant="secondary">
              Start Learning
            </ButtonLink>
            <Link
              href="/ecosystem"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl px-2 text-sm font-medium text-text-secondary underline-offset-4 transition hover:text-text hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
            >
              Explore the Ecosystem
              <span aria-hidden="true">&rarr;</span>
            </Link>
          </div>
        </div>

        <div className="relative">
          <div className="relative overflow-hidden rounded-3xl border border-border bg-surface/40 p-6 backdrop-blur sm:p-10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-60"
              style={{
                backgroundImage:
                  "linear-gradient(to right, rgba(148, 163, 184, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(148, 163, 184, 0.08) 1px, transparent 1px)",
                backgroundSize: "2.5rem 2.5rem",
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-blue/15 blur-3xl"
            />

            <div className="relative mx-auto flex max-w-[28rem] items-center justify-center py-4">
              <Image
                src="/brand/hub-logo-transparent.png"
                alt=""
                width={1080}
                height={1080}
                sizes="(min-width: 1024px) 28rem, 80vw"
                priority
                className="h-auto w-full max-w-[28rem] object-contain"
              />
            </div>

            <ul className="relative mt-6 flex flex-wrap justify-center gap-2.5">
              {signalChips.map((label) => (
                <li
                  key={label}
                  className="rounded-full border border-border bg-bg-elevated/80 px-3.5 py-1.5 text-xs font-medium text-text-secondary backdrop-blur"
                >
                  {label}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
