import { describe, expect, it } from "vitest";
import {
  emailSchema,
  fullNameSchema,
  loginFormSchema,
  normalizeEmail,
  normalizeFullName,
  passwordSchema,
  parseOptIn,
  registerFormSchema,
} from "./validation";

describe("validation", () => {
  it("normalizes emails and rejects invalid ones", () => {
    expect(normalizeEmail("  USER@Example.COM ")).toBe("user@example.com");
    expect(emailSchema.safeParse("not-an-email").success).toBe(false);
  });

  it("requires passwords to be 8 through 72 characters", () => {
    expect(passwordSchema.safeParse("12345678").success).toBe(true);
    expect(passwordSchema.safeParse("1234567").success).toBe(false);
    expect(passwordSchema.safeParse("a".repeat(73)).success).toBe(false);
  });

  it("normalizes full names and validates length", () => {
    expect(normalizeFullName("  Ada   Lovelace  ")).toBe("Ada Lovelace");
    expect(fullNameSchema.safeParse("A").success).toBe(false);
    expect(fullNameSchema.safeParse("A".repeat(101)).success).toBe(false);
  });

  it("login intent accepts only password, magic-link, or resend-verification", () => {
    expect(
      loginFormSchema.safeParse({
        email: "a@b.co",
        intent: "password",
        password: "12345678",
        group: "general",
      }).success,
    ).toBe(true);
    expect(
      loginFormSchema.safeParse({
        email: "a@b.co",
        intent: "magic-link",
        group: "general",
      }).success,
    ).toBe(true);
    expect(
      loginFormSchema.safeParse({
        email: "a@b.co",
        intent: "resend-verification",
        group: "general",
      }).success,
    ).toBe(true);
    expect(
      loginFormSchema.safeParse({
        email: "a@b.co",
        intent: "other",
        group: "general",
      }).success,
    ).toBe(false);
    expect(
      loginFormSchema.safeParse({
        email: "a@b.co",
        intent: "password",
        group: "general",
      }).success,
    ).toBe(false);
  });

  it("register form requires matching passwords and a valid group", () => {
    expect(
      registerFormSchema.safeParse({
        email: "a@b.co",
        password: "12345678",
        confirmPassword: "12345678",
        fullName: "Ada Lovelace",
        marketingOptIn: false,
        group: "general",
      }).success,
    ).toBe(true);
    expect(
      registerFormSchema.safeParse({
        email: "a@b.co",
        password: "12345678",
        confirmPassword: "different",
        fullName: "Ada Lovelace",
        marketingOptIn: false,
        group: "general",
      }).success,
    ).toBe(false);
    expect(
      registerFormSchema.safeParse({
        email: "a@b.co",
        password: "12345678",
        confirmPassword: "12345678",
        fullName: "Ada Lovelace",
        marketingOptIn: false,
        group: "admin",
      }).success,
    ).toBe(false);
  });

  it("parses marketing opt-in values", () => {
    expect(parseOptIn(undefined)).toBe(false);
    expect(parseOptIn("yes")).toBe(false);
    expect(parseOptIn("true")).toBe(true);
    expect(parseOptIn("false")).toBe(false);
  });
});
