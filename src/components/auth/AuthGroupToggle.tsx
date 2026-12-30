import Link from "next/link";
import type { AccountGroup } from "@/lib/auth/groups";
import { buildAuthPageHref } from "@/lib/auth/urls";
import { cn } from "@/lib/utils";

export type AuthPagePath = "/login" | "/register" | "/forgot-password" | "/reset-password";

const groups: AccountGroup[] = ["general", "mentee"];

export function AuthGroupToggle({
  path,
  group,
  next,
  configuredGroups,
}: {
  path: AuthPagePath;
  group: AccountGroup;
  next?: string;
  configuredGroups?: Partial<Record<AccountGroup, boolean>>;
}) {
  return (
    <nav aria-label="Account type" className="mb-5 flex gap-2">
      {groups.map((option) => {
        const selected = option === group;
        const unavailable = configuredGroups?.[option] === false;
        return (
          <Link
            key={option}
            href={buildAuthPageHref(path, { group: option, next })}
            aria-current={selected ? "page" : undefined}
            data-unavailable={unavailable ? "true" : undefined}
            className={cn(
              "rounded-lg px-3 py-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
              selected
                ? "bg-brand-blue text-bg"
                : "bg-surface-2 text-text hover:bg-surface",
              unavailable && !selected ? "opacity-70" : "",
            )}
          >
            {option === "general" ? "General" : "Mentee"}
          </Link>
        );
      })}
    </nav>
  );
}
