import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

type FooterLinkItem = {
  label: string;
  href: string;
  external?: boolean;
};

const columns: { title: string; links: FooterLinkItem[] }[] = [
  {
    title: "Platform",
    links: [
      { label: "Home", href: "/" },
      { label: "Ecosystem", href: "/ecosystem" },
      { label: "Education", href: "/education" },
      { label: "Intelligence", href: "/intelligence" },
      { label: "Bubbles", href: "/bubbles" },
      { label: "About", href: "/about" },
      { label: "Team", href: "/team" },
    ],
  },
  {
    title: "Education",
    links: [
      { label: "Learn", href: "/learn" },
      { label: "Academy", href: "/academy" },
    ],
  },
  {
    title: "Ecosystem",
    links: [
      { label: "Big Five Token", href: "/ecosystem" },
      { label: "BabyBFT", href: "https://babybft.com/", external: true },
      { label: "Big Five Swap", href: "https://bigfiveswap.io/", external: true },
      { label: "Foundation", href: "/about" },
    ],
  },
];

const socialLinks = [
  { label: "X (Twitter)", name: "NZVEDAZ on X (Twitter)", href: "https://twitter.com/NzvedazCrypto" },
  { label: "Facebook", name: "NZVEDAZ on Facebook", href: "https://www.facebook.com/VengieZim/" },
  { label: "Instagram", name: "NZVEDAZ on Instagram", href: "https://www.instagram.com/nzvedazcryptoacademy/" },
  { label: "TikTok", name: "NZVEDAZ on TikTok", href: "https://www.tiktok.com/@nzvedazcryptohub" },
  { label: "YouTube", name: "NZVEDAZ on YouTube", href: "https://youtube.com/@nzvedazcryptohub" },
];

const footerLinkClasses =
  "inline-flex min-h-11 items-center rounded-md text-sm text-text-secondary transition hover:text-text hover:underline hover:underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2 focus-visible:ring-offset-bg-elevated";

function FooterLink({ href, external, children }: { href: string; external?: boolean; children: string }) {
  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={footerLinkClasses}>
        {children}
      </a>
    );
  }
  if (href.startsWith("mailto:")) {
    return (
      <a href={href} className={cn(footerLinkClasses, "break-all")}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={footerLinkClasses}>
      {children}
    </Link>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-border bg-bg-elevated/60">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.2fr_1.1fr]">
          <div className="max-w-sm">
            <div className="flex items-center gap-3">
              <Image
                src="/brand/hub-logo-transparent.png"
                alt=""
                width={36}
                height={36}
                className="h-9 w-9 object-contain"
              />
              <span className="text-base font-bold tracking-tight text-text">NZVEDAZ Crypto Hub &amp; Academy</span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-text-secondary">
              African-rooted cryptocurrency intelligence, blockchain education and ecosystem platform.
            </p>
          </div>

          {columns.map((column) => (
            <div key={column.title}>
              <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-text-muted">{column.title}</h2>
              <ul className="mt-4 flex flex-col gap-2.5">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <FooterLink href={link.href} external={link.external}>
                      {link.label}
                    </FooterLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-text-muted">Connect</h2>
            <ul className="mt-4 flex flex-col gap-2.5">
              <li>
                <FooterLink href="mailto:enquiries@nzvedazcryptohub.io">enquiries@nzvedazcryptohub.io</FooterLink>
              </li>
              {socialLinks.map((social) => (
                <li key={social.name}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.name}
                    className={footerLinkClasses}
                  >
                    {social.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-border pt-6 text-xs leading-relaxed text-text-muted">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p>© 2026 NZVEDAZ Crypto Hub. All rights reserved.</p>
            <p className="w-fit rounded-full border border-border px-3 py-1 font-medium text-text-secondary">
              Not financial advice.
            </p>
          </div>
          <nav aria-label="Legal" className="flex flex-wrap gap-x-5 gap-y-1">
            <Link href="/privacy" className="rounded-md transition hover:text-text hover:underline">
              Privacy
            </Link>
            <Link href="/terms" className="rounded-md transition hover:text-text hover:underline">
              Terms
            </Link>
            <Link href="/disclaimer" className="rounded-md transition hover:text-text hover:underline">
              Disclaimer
            </Link>
          </nav>
          <p>
            Educational and market information only. Nothing on this site is financial advice. Market data is provided
            for informational purposes and may be delayed or aggregated. Data by CoinGecko.
          </p>
        </div>
      </div>
    </footer>
  );
}
