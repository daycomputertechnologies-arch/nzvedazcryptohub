import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AccountSessions, VerifiedAccount } from "@/lib/auth/session";

const mocks = vi.hoisted(() => ({
  loadAccountSessions: vi.fn(),
  isAuthConfigured: vi.fn(),
}));

vi.mock("@/lib/auth/session", () => ({ loadAccountSessions: mocks.loadAccountSessions }));
vi.mock("@/lib/auth/groups", async () => {
  const actual = await vi.importActual<typeof import("@/lib/auth/groups")>("@/lib/auth/groups");
  return { ...actual, isAuthConfigured: mocks.isAuthConfigured };
});
vi.mock("@/components/education/LessonActions", () => ({ LessonActions: () => null }));

import LessonPage from "./page";

const MENTEE_BODY = "A Bitcoin wallet manages keys.";
const QUIZ_HEADING = "Knowledge check";
const MENTEE_COURSE = "bitcoin-fundamentals";
const MENTEE_LESSON = "bitcoin-wallets-and-addresses";
const PUBLIC_LESSON = "what-is-bitcoin";

function account(group: "general" | "mentee"): VerifiedAccount {
  return {
    group,
    userId: `${group}-user`,
    email: `${group}@example.com`,
    fullName: group,
    marketingOptIn: false,
    welcomeEmailSentAt: null,
  };
}

function sessions(general: VerifiedAccount | null, mentee: VerifiedAccount | null): AccountSessions {
  return { general, mentee };
}

async function renderLesson(course: string, lesson: string): Promise<string> {
  const element = await LessonPage({ params: Promise.resolve({ course, lesson }) });
  return renderToStaticMarkup(element);
}

describe("LessonPage server-side gating", () => {
  beforeEach(() => {
    mocks.loadAccountSessions.mockReset();
    mocks.isAuthConfigured.mockReset();
  });

  it("renders the gate and no lesson blocks or quiz for a guest on a Mentee lesson", async () => {
    mocks.loadAccountSessions.mockResolvedValue(sessions(null, null));
    mocks.isAuthConfigured.mockReturnValue(true);
    const html = await renderLesson(MENTEE_COURSE, MENTEE_LESSON);
    expect(html).toContain("Mentees only");
    expect(html).toContain("group=mentee");
    expect(html).not.toContain(MENTEE_BODY);
    expect(html).not.toContain(QUIZ_HEADING);
  });

  it("renders the gate and no lesson blocks or quiz for a General-only user", async () => {
    mocks.loadAccountSessions.mockResolvedValue(sessions(account("general"), null));
    mocks.isAuthConfigured.mockReturnValue(true);
    const html = await renderLesson(MENTEE_COURSE, MENTEE_LESSON);
    expect(html).toContain("Your verified General account stays active");
    expect(html).not.toContain(MENTEE_BODY);
    expect(html).not.toContain(QUIZ_HEADING);
  });

  it("renders the unavailable gate without content when Mentee auth is not configured", async () => {
    mocks.loadAccountSessions.mockResolvedValue(sessions(null, null));
    mocks.isAuthConfigured.mockReturnValue(false);
    const html = await renderLesson(MENTEE_COURSE, MENTEE_LESSON);
    expect(html).toContain("Accounts unavailable");
    expect(html).toContain("/education");
    expect(html).not.toContain(MENTEE_BODY);
    expect(html).not.toContain(QUIZ_HEADING);
  });

  it("renders lesson blocks and quiz for a verified Mentee", async () => {
    mocks.loadAccountSessions.mockResolvedValue(sessions(null, account("mentee")));
    mocks.isAuthConfigured.mockReturnValue(true);
    const html = await renderLesson(MENTEE_COURSE, MENTEE_LESSON);
    expect(html).toContain(MENTEE_BODY);
    expect(html).toContain(QUIZ_HEADING);
    expect(html).not.toContain("Mentees only</h2>");
  });

  it("keeps public lessons available without configuration or sessions", async () => {
    mocks.loadAccountSessions.mockResolvedValue(sessions(null, null));
    mocks.isAuthConfigured.mockReturnValue(false);
    const html = await renderLesson(MENTEE_COURSE, PUBLIC_LESSON);
    expect(html).toContain("Bitcoin is a peer-to-peer digital currency");
    expect(html).not.toContain("Accounts unavailable");
  });
});
