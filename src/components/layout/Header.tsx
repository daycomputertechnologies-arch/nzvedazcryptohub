/**
 * Primary site header with mobile navigation toggle.
 * Contains logo, navigation links, and guest or signed-in account actions.
 * Accessible with keyboard focus and screen reader support.
 */
"use client";

import Image from "next/image";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { InstallAppButton } from "@/components/ui/InstallAppButton";
import type { AccountGroup } from "@/lib/auth/groups";
import { cn } from "@/lib/utils";

type NavLink = { name: string; href: string };

const navLinks: NavLink[] = [
  { name: "Ecosystem", href: "/ecosystem" },
  { name: "Education", href: "/education" },
  { name: "Intelligence", href: "/intelligence" },
  { name: "Promotions", href: "/promotions" },
  { name: "Bubbles", href: "/bubbles" },
  { name: "About", href: "/about" },
  { name: "Team", href: "/team" },
];

const focusRingClasses =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2 focus-visible:ring-offset-bg";

const mobileLinkClasses =
  "flex min-h-11 items-center rounded-xl px-3 text-base font-medium text-text-secondary transition hover:bg-surface hover:text-text";

const badgeClasses =
  "rounded-full bg-surface-2 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-brand-teal";

export type HeaderAccount = { group: AccountGroup; fullName: string };
export type HeaderProps = {
  accounts?: HeaderAccount[];
  activeGroup?: AccountGroup | null;
  logoutAction?: () => Promise<void>;
};

function groupLabel(group: AccountGroup): string {
  return group === "mentee" ? "Mentee" : "General";
}

export function Header({ accounts = [], activeGroup = null, logoutAction }: HeaderProps) {
  const [open, setOpen] = useState(false);
  const activeAccount =
    (activeGroup ? accounts.find((account) => account.group === activeGroup) : undefined) ??
    accounts[0] ??
    null;
  const otherAccount = activeAccount
    ? (accounts.find((account) => account.group !== activeAccount.group) ?? null)
    : null;
  const signedIn = accounts.length > 0;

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
              CRYPTO HUB &amp; ACADEMY
            </span>
          </span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-7 lg:flex">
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
          <InstallAppButton className="mr-1" />
          {signedIn ? (
            <>
              <ButtonLink href="/dashboard" variant="ghost" size="sm">
                Dashboard
              </ButtonLink>
              <ButtonLink href="/account" variant="ghost" size="sm">
                Account
              </ButtonLink>
              {activeAccount ? (
                <span className="flex items-center gap-2 pl-1 text-xs text-text-secondary">
                  <span className="font-medium text-text">{activeAccount.fullName}</span>
                  <span className={badgeClasses}>{groupLabel(activeAccount.group)}</span>
                </span>
              ) : null}
              {otherAccount ? (
                <span className="text-[11px] text-text-muted">
                  {groupLabel(otherAccount.group)} also signed in
                </span>
              ) : null}
              {logoutAction ? (
                <form action={logoutAction}>
                  <button
                    type="submit"
                    className={cn(
                      "inline-flex min-h-11 items-center justify-center rounded-xl px-3.5 text-sm font-medium text-text-muted transition hover:text-text",
                      focusRingClasses,
                    )}
                  >
                    Log out
                  </button>
                </form>
              ) : null}
            </>
          ) : (
            <>
              <ButtonLink href="/login" variant="ghost" size="sm">
                Log in
              </ButtonLink>
              <ButtonLink href="/register" size="sm">
                Register
              </ButtonLink>
            </>
          )}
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
                className={cn(mobileLinkClasses, focusRingClasses)}
              >
                {link.name}
              </Link>
            ))}
            <div className="mt-3 flex flex-col gap-2 border-t border-border pt-4">
              <InstallAppButton className="w-full justify-center" />
              {signedIn ? (
                <>
                  {activeAccount ? (
                    <div className="flex flex-wrap items-center gap-2 px-3 py-2 text-sm text-text">
                      <span className="font-medium">{activeAccount.fullName}</span>
                      <span className={badgeClasses}>{groupLabel(activeAccount.group)}</span>
                      {otherAccount ? (
                        <span className="text-xs text-text-muted">
                          {groupLabel(otherAccount.group)} also signed in
                        </span>
                      ) : null}
                    </div>
                  ) : null}
                  <Link
                    href="/dashboard"
                    onClick={() => setOpen(false)}
                    className={cn(mobileLinkClasses, focusRingClasses)}
                  >
                    Dashboard
                  </Link>
                  <Link
                    href="/account"
                    onClick={() => setOpen(false)}
                    className={cn(mobileLinkClasses, focusRingClasses)}
                  >
                    Account
                  </Link>
                  {logoutAction ? (
                    <form action={logoutAction}>
                      <button
                        type="submit"
                        className={cn(
                          "inline-flex min-h-11 items-center justify-center rounded-xl px-3.5 text-sm font-medium text-text-muted transition hover:text-text",
                          focusRingClasses,
                        )}
                      >
                        Log out
                      </button>
                    </form>
                  ) : null}
                </>
              ) : (
                <>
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
                </>
              )}
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
