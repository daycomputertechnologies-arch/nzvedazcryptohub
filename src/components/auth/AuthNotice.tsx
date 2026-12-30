import type { ReactNode } from "react";

export type AuthNoticeTone = "error" | "success" | "info";

export function AuthNotice({
  tone = "info",
  children,
}: {
  tone?: AuthNoticeTone;
  children?: ReactNode;
}) {
  if (children === null || children === undefined || children === false || children === "") {
    return null;
  }

  const role = tone === "error" ? "alert" : "status";
  const toneClasses =
    tone === "error"
      ? "border-red-500/30 bg-red-500/10 text-red-200"
      : tone === "success"
        ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-200"
        : "border-amber-500/30 bg-amber-500/10 text-amber-200";

  return (
    <p role={role} className={`mt-4 rounded-lg border p-3 text-sm ${toneClasses}`}>
      {children}
    </p>
  );
}
