/**
 * Site footer with navigation links, social links, and legal information.
 * Contains three column sections: Platform, Education, and Ecosystem,
 * plus social media links and legal disclaimers.
 * Accessible with proper heading hierarchy and link relationships.
 */
import Image from "next/image";
import Link from "next/link";

/** Footer link item configuration */
type FooterLinkItem = {
  /** Link display label */
  label: string;
  /** Link URL path or external URL */
  href: string;
  /** Whether the link opens in a new tab */
  external?: boolean;
};

/** Social link configuration */
type SocialLink = {
  /** Display label with platform name */
  label: string;
  /** Platform profile URL */
  href: string;
  /** Accessible label for screen readers */
  name: string;
};

/** Footer social link items */
const socialLinks: SocialLink[] = [
  {
    label: "X (Twitter)",
    name: "NZVEDAZ on X (Twitter)",
    href: "https://twitter.com/NzvedazCrypto",
  },
  {
    label: "Facebook",
    name: "NZVEDAZ on Facebook",
    href: "https://www.facebook.com/VengieZim/",
  },
  {
    label: "Instagram",
    name: "NZVEDAZ on Instagram",
    href: "https://www.instagram.com/nzvedazcryptoacademy/",
  },
  {
    label: "TikTok",
    name: "NZVEDAZ on TikTok",
    href: "https://www.tiktok.com/@nzvedazcryptohub",
  },
  {
    label: "YouTube",
    name: "NZVEDAZ on YouTube",
    href: "https://youtube.com/@nzvedazcryptohub",
  },
];

/** Footer navigation column groupings */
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
      { label: "Academy", href: "/education", external: false },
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

/**
 * Individual footer link component
 * Renders as Next.js Link for internal links or anchor tag for external/mailto links.
 */
function FooterLink({
  href,
  external,
  children,
}: {
  href: string;
  external?: boolean;
  children: string;
}) {
  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-11 items-center rounded-md text-sm text-text-secondary transition hover:text-text hover:underline hover:underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2 focus-visible:ring-offset-bg-elevated"
      >
        {children}
      </a>
    );
  }
  if (href.startsWith("mailto:")) {
    return (
      <a
        href={href}
        className="inline-flex min-h-11 items-center rounded-md text-sm text-text-secondary transition hover:text-text hover:underline hover:underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2 focus-visible:ring-offset-bg-elevated whitespace-nowrap"
      >
        {children}
      </a>
    );
  }
  return (
    <Link
      href={href}
      className="inline-flex min-h-11 items-center rounded-md text-sm text-text-secondary transition hover:text-text hover:underline hover:underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2 focus-visible:ring-offset-bg-elevated"
    >
      {children}
    </Link>
  );
}

/**
 * Site Footer component
 * - Three-column link grid (Platform, Education, Ecosystem)
 * - Social media links with external rel=noopener
 * - Legal disclaimers and copyright
 * - Email contact link
 */
export function Footer() {
  return (
    <footer className="border-t border-border bg-bg-elevated/60">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.2fr_1.1fr]">
          <div className="max-w-sm">
            <div className="flex items-center gap-3">
              <Image
                src="/brand/hub-logo-transparent.png"
                alt="NZVEDAZ Crypto Hub logo"
                width={36}
                height={36}
                className="h-9 w-9 object-contain"
              />
              <span className="text-base font-bold tracking-tight text-text">NZVEDAZ Crypto Hub & Academy</span>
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
                    className="inline-flex min-h-11 items-center rounded-md text-sm text-text-secondary transition hover:text-text hover:underline hover:underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2 focus-visible:ring-offset-bg-elevated"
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