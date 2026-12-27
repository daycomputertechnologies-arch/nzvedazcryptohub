// Simple in‑memory store for one‑time recovery codes (used by the password‑reset flow).
// In a production app you would back this with a DB table and an expiry policy.
const recoveryCodes = new Map<string, { used: boolean; expires: number }>();

/**
 * Generate a random one‑time recovery code.
 * @param length Number of characters (default 8). Uses uppercase letters + digits.
 * @returns The new code.
 */
export function generateRecoveryCode(length = 8): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < length; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  const expires = Date.now() + 24 * 60 * 60 * 1000; // 24 h validity
  recoveryCodes.set(code, { used: false, expires });
  return code;
}

/**
 * Verify a recovery code.
 * Returns an object describing validity and whether it has already been used.
 * @param code The code to check.
 * @returns { valid, used } or null if the code is not known.
 */
export function verifyRecoveryCode(code: string): { valid: boolean; used: boolean } | null {
  const entry = recoveryCodes.get(code);
  if (!entry) return null;
  if (entry.used) return { valid: false, used: true };
  if (Date.now() > entry.expires) {
    // Expired – remove so it can’t be reused.
    recoveryCodes.delete(code);
    return { valid: false, used: false };
  }
  return { valid: true, used: false };
}

/**
 * Mark a code as used after a successful password‑reset.
 * @param code The code that was verified.
 */
export function markRecoveryCodeUsed(code: string): void {
  const entry = recoveryCodes.get(code);
  if (entry) entry.used = true;
}
