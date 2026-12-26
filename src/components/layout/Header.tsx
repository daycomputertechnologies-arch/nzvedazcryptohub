/**
 * Primary site header with mobile navigation toggle.
 * Contains logo, navigation links, and action buttons (login/register).
 * Accessible with keyboard focus and screen reader support.
 */
"use client";

import Image from "next/image";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { cn } from "@/lib/utils";

/** Navigation link configuration */
type NavLink = {
  /** Link display text */
  name: string;
  /** Link URL path */
  href: string;
};

/** Header navigation configuration */
const navLinks: NavLink[] = [
  { name: "Ecosystem", href: "/ecosystem" },
  { name: "Education", href: "/education" },
  { name: "Intelligence", href: "/intelligence" },
  { name: "Bubbles", href: "/bubbles" },
  { name: "About", href: "/about" },
  { name: "Team", href: "/team" },
];

/** Focus ring classes for consistent focus styling */
const focusRingClasses =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2 focus-visible:ring-offset-bg";

/**
 * Site Header component
 * - Logo linking to home
 * - Desktop navigation links
 * - Mobile navigation toggle
 * - Login/Register CTA buttons
 */
export function Header() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <header
      className="sticky top-0 z-50 border-b border-border bg-bg/80 backdrop-blur"
      aria-label="Main site header"
    >
      <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          aria-label="NZVEDAZ Crypto Hub home"
          className={cn("flex min-h-11 items-center gap-3 rounded-xl", focusRingClasses)}
        >
          <Image
            src="/brand/hub-logo-transparent.png"
            alt="NZVEDAZ Crypto Hub logo"
            width={44}
            height={44}
            priority
            className="h-11 w-11 object-contain"
          />
          <span className="flex flex-col leading-tight">
            <span className="text-sm font-bold uppercase tracking-[0.18em] text-text">NZVEDAZ</span>
            <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-text-muted">
              CRYPTO HUB & ACADEMY
            </span>
          </span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 lg:flex"
        >
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "inline-flex min-h-11 items-center rounded-md text-sm font-medium text-text-secondary transition hover:text-text hover:underline hover:underline-offset-4",
                focusRingClasses,
              )}
            >
              {link.name}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <ButtonLink href="/login" variant="ghost" size="sm">
            Log in
          </ButtonLink>
          <ButtonLink href="/register" size="sm">
            Register
          </ButtonLink>
        </div>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-controls="mobile-nav"
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
          className={cn(
            "inline-flex h-11 w-11 items-center justify-center rounded-xl border border-border text-text transition hover:bg-surface lg:hidden",
            focusRingClasses,
          )}
        >
          {open ? <X aria-hidden="true" className="h-5 w-5" /> : <Menu aria-hidden="true" className="h-5 w-5" />}
        </button>
      </div>

      {open ? (
        <div id="mobile-nav" className="border-t border-border bg-bg lg:hidden">
          <nav
            aria-label="Mobile primary navigation"
            className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6 lg:px-8"
          >
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "flex min-h-11 items-center rounded-xl px-3 text-base font-medium text-text-secondary transition hover:bg-surface hover:text-text",
                  focusRingClasses,
                )}
              >
                {link.name}
              </Link>
            ))}
            <div className="mt-3 flex flex-col gap-2 border-t border-border pt-4">
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className={cn(
                  "inline-flex min-h-11 items-center justify-center rounded-xl px-3.5 text-sm font-medium text-text-muted transition hover:text-text",
                  focusRingClasses,
                )}
              >
                Log in
              </Link>
              <Link
                href="/register"
                onClick={() => setOpen(false)}
                className={cn(
                  "inline-flex min-h-11 items-center justify-center rounded-xl bg-gradient-to-r from-brand-blue to-brand-teal px-3.5 text-sm font-medium text-bg shadow-lg shadow-brand-blue/20 transition hover:brightness-110",
                  focusRingClasses,
                )}
              >
                Register
              </Link>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}