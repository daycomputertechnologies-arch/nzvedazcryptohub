import { describe, expect, it } from "vitest";
import { COACH_PHONE_PLACEHOLDER, coaches, leadership } from "@/content/team";

describe("team placeholders", () => {
  it("lists CEO and COO without phone placeholders", () => {
    expect(leadership.map((member) => member.role)).toEqual(["CEO", "COO"]);
    expect(leadership.every((member) => member.phone === undefined)).toBe(true);
  });

  it("lists 12 coaches with phone placeholders only", () => {
    expect(coaches).toHaveLength(12);
    expect(coaches[0].role).toBe("Coach 1");
    expect(coaches[11].role).toBe("Coach 12");
    expect(coaches.every((member) => member.phone === COACH_PHONE_PLACEHOLDER)).toBe(true);
    expect(leadership.some((member) => member.phone !== undefined)).toBe(false);
  });
});
