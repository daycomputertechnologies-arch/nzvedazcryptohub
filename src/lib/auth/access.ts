import type { LessonAccess } from "@/content/learn/types";
import type { AccountSessions } from "./session";

export type LessonGateVariant = "guest" | "general" | "unavailable";

export function resolveLessonAccess(
  access: LessonAccess,
  sessions: AccountSessions,
  authConfigured: boolean,
): "allow" | LessonGateVariant {
  if (access === "public") return "allow";
  if (!authConfigured) return "unavailable";
  if (sessions.mentee) return "allow";
  if (sessions.general) return "general";
  return "guest";
}
