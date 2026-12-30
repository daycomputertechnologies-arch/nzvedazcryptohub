import { describe, expect, it } from "vitest";
import {
  createRecoveryMarker,
  isRecoveryMarkerValid,
  RECOVERY_MARKER_TTL_SECONDS,
} from "./recovery";

const NOW = 1_800_000_000_000;
const USER_ID = "11111111-2222-3333-4444-555555555555";

describe("recovery markers", () => {
  it("uses a 900 second TTL", () => {
    expect(RECOVERY_MARKER_TTL_SECONDS).toBe(900);
  });

  it("formats the marker as userId:expiresAt", () => {
    expect(createRecoveryMarker(USER_ID, NOW)).toBe(`${USER_ID}:${NOW + 900_000}`);
  });

  it("accepts only the exact user before expiry", () => {
    const marker = createRecoveryMarker(USER_ID, NOW);
    expect(isRecoveryMarkerValid(marker, USER_ID, NOW)).toBe(true);
    expect(isRecoveryMarkerValid(marker, USER_ID, NOW + 899_999)).toBe(true);
    expect(isRecoveryMarkerValid(marker, USER_ID, NOW + 900_000)).toBe(false);
    expect(isRecoveryMarkerValid(marker, USER_ID, NOW + 900_001)).toBe(false);
    expect(isRecoveryMarkerValid(marker, "other-user", NOW)).toBe(false);
  });

  it("rejects missing, malformed, non-numeric and future markers", () => {
    expect(isRecoveryMarkerValid(undefined, USER_ID, NOW)).toBe(false);
    expect(isRecoveryMarkerValid("", USER_ID, NOW)).toBe(false);
    expect(isRecoveryMarkerValid("not-a-marker", USER_ID, NOW)).toBe(false);
    expect(isRecoveryMarkerValid(`${USER_ID}:`, USER_ID, NOW)).toBe(false);
    expect(isRecoveryMarkerValid(`:${NOW + 1000}`, USER_ID, NOW)).toBe(false);
    expect(isRecoveryMarkerValid(`${USER_ID}:not-a-number`, USER_ID, NOW)).toBe(false);
    expect(isRecoveryMarkerValid(`${USER_ID}:${NOW + 900_001}`, USER_ID, NOW)).toBe(false);
    expect(isRecoveryMarkerValid(`${USER_ID}:${NOW + 900_002}`, USER_ID, NOW + 1)).toBe(false);
    expect(isRecoveryMarkerValid(`${USER_ID}:${NOW - 1}`, USER_ID, NOW)).toBe(false);
  });
});
