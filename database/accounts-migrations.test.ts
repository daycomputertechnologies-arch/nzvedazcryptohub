import { describe, it, expect } from "vitest";
import { readFileSync } from "fs";
import path from "path";

const base = path.join(import.meta.dirname, "migrations");

function load(filename: string) {
  return readFileSync(path.join(base, filename), "utf-8");
}

const shared = load("202612260001_shared_account_schema.sql");
const general = load("202612260002_general_accounts.sql");
const mentee = load("202612260003_mentee_accounts.sql");

describe("migration contract (static)", () => {
  it("shared schema contains required tables and columns", () => {
    const required = [
      "profiles",
      "entitlements",
      "course_progress",
      "bookmarks",
      "quiz_attempts",
      "announcements",
      "created_at",
      "updated_at",
    ];
    for (const token of required) {
      expect(shared).toContain(token);
    }
  });

  it("general schema contains trigger and policies", () => {
    const required = [
      "general_on_auth_user_insert",
      "general_auth_user_insert",
      "mark_welcome_email_sent",
      "set_own_marketing_preference",
      "general_free",
    ];
    for (const token of required) {
      expect(general).toContain(token);
    }
  });

  it("mentee schema contains allowlist and guard", () => {
    const required = [
      "mentee_allowlist",
      "mentee_on_auth_user_insert",
      "mentee_after_auth_user_insert",
      "MENTEE_SIGNUP_NOT_ELIGIBLE",
      "academy_lifetime",
    ];
    for (const token of required) {
      expect(mentee).toContain(token);
    }
  });
});
