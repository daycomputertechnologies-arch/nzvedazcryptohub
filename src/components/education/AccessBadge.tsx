import { Lock, Unlock } from "lucide-react";
import type { LessonAccess } from "@/content/learn/types";
import { cn } from "@/lib/utils";

export function AccessBadge({ access }: { access: LessonAccess }) {
  const mentee = access === "mentee";
  const Icon = mentee ? Lock : Unlock;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium",
        mentee
          ? "border-warning/40 bg-warning/10 text-warning"
          : "border-brand-teal/40 bg-brand-teal/10 text-brand-teal",
      )}
    >
      <Icon aria-hidden="true" className="h-3 w-3" />
      {mentee ? "Mentees only" : "Free"}
    </span>
  );
}
