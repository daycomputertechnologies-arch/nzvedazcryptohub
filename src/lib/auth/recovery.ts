export const RECOVERY_MARKER_TTL_SECONDS = 900;

export function createRecoveryMarker(userId: string, now: number = Date.now()): string {
  const expiresAt = Math.floor(now) + RECOVERY_MARKER_TTL_SECONDS * 1000;
  return `${userId}:${expiresAt}`;
}

export function isRecoveryMarkerValid(
  value: string | undefined,
  expectedUserId: string,
  now: number = Date.now(),
): boolean {
  if (typeof value !== "string" || value.length === 0 || value.length > 2048) return false;
  const separator = value.lastIndexOf(":");
  if (separator <= 0 || separator === value.length - 1) return false;
  const userId = value.slice(0, separator);
  const expiresRaw = value.slice(separator + 1);
  if (userId !== expectedUserId) return false;
  if (!/^[0-9]+$/.test(expiresRaw)) return false;
  const expiresAt = Number(expiresRaw);
  if (!Number.isSafeInteger(expiresAt)) return false;
  if (now >= expiresAt) return false;
  if (expiresAt > now + RECOVERY_MARKER_TTL_SECONDS * 1000) return false;
  return true;
}

export function recoveryCookieOptions(): {
  httpOnly: true;
  sameSite: "lax";
  secure: boolean;
  path: string;
  maxAge: number;
} {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: RECOVERY_MARKER_TTL_SECONDS,
  };
}
