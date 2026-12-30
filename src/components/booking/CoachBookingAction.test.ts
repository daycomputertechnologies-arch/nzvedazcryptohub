import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  createMenteeAdminClient: vi.fn(),
  revalidatePath: vi.fn(),
  insert: vi.fn(),
}));

vi.mock("@/lib/supabase/admin", () => ({
  createMenteeAdminClient: mocks.createMenteeAdminClient,
}));
vi.mock("next/cache", () => ({
  revalidatePath: mocks.revalidatePath,
}));

import { bookCoachSession, type BookingState } from "./CoachBookingAction";

const initialState: BookingState = { status: "idle" };

function formData(overrides: Record<string, string> = {}): FormData {
  const fd = new FormData();
  fd.set("menteeEmail", "Mentee@Example.com");
  fd.set("menteePhone", "+27 82 123 4567");
  fd.set("coachEmail", "coach1@nzvedazcryptohub.io");
  fd.set("topic", "Portfolio building");
  fd.set("timeSlot", "10:00");
  for (const [key, value] of Object.entries(overrides)) fd.set(key, value);
  return fd;
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.insert.mockResolvedValue({ error: null });
  mocks.createMenteeAdminClient.mockReturnValue({
    from: vi.fn(() => ({ insert: mocks.insert })),
  });
});

describe("bookCoachSession", () => {
  it("validates email, phone, coach, topic, and time slot before touching the database", async () => {
    await expect(
      bookCoachSession(initialState, formData({ menteeEmail: "bad-email" })),
    ).resolves.toEqual({ status: "error", message: "Enter a valid email address." });

    await expect(
      bookCoachSession(initialState, formData({ menteePhone: "123" })),
    ).resolves.toEqual({ status: "error", message: "Enter a valid WhatsApp phone number." });

    await expect(
      bookCoachSession(initialState, formData({ coachEmail: "unknown@nzvedazcryptohub.io" })),
    ).resolves.toEqual({ status: "error", message: "Choose a valid coach." });

    await expect(
      bookCoachSession(initialState, formData({ topic: "Not a real topic" })),
    ).resolves.toEqual({ status: "error", message: "Choose a topic." });

    await expect(
      bookCoachSession(initialState, formData({ timeSlot: "23:59" })),
    ).resolves.toEqual({ status: "error", message: "Choose a time slot." });

    expect(mocks.createMenteeAdminClient).not.toHaveBeenCalled();
  });

  it("rejects overlong email and phone values", async () => {
    const longEmail = `${"a".repeat(250)}@example.com`;
    await expect(
      bookCoachSession(initialState, formData({ menteeEmail: longEmail })),
    ).resolves.toEqual({ status: "error", message: "Enter a valid email address." });

    const longPhone = `+${"1".repeat(35)}`;
    await expect(
      bookCoachSession(initialState, formData({ menteePhone: longPhone })),
    ).resolves.toEqual({ status: "error", message: "Enter a valid WhatsApp phone number." });
  });

  it("inserts a normalized pending booking and revalidates the admin page", async () => {
    const state = await bookCoachSession(initialState, formData());

    expect(state.status).toBe("success");
    expect(state.message).toMatch(/^Booking request BK-/);
    expect(state.message).toContain("Coach 1");
    expect(state.message).toContain("Portfolio building");
    expect(state.message).toContain("10:00");

    expect(mocks.insert).toHaveBeenCalledWith(
      expect.objectContaining({
        booking_ref: expect.stringMatching(/^BK-[A-Z0-9]+-[A-F0-9]{4}$/),
        coach_email: "coach1@nzvedazcryptohub.io",
        coach_role: "Coach 1",
        topic: "Portfolio building",
        time_slot: "10:00",
        mentee_email: "mentee@example.com",
        mentee_phone: "+27 82 123 4567",
        status: "pending",
      }),
    );
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/admin/bookings");
  });

  it("returns a generic error when the insert fails or the client throws", async () => {
    mocks.insert.mockResolvedValue({ error: { message: "db down" } });
    await expect(bookCoachSession(initialState, formData())).resolves.toEqual({
      status: "error",
      message: "Could not submit booking request. Try again.",
    });

    mocks.createMenteeAdminClient.mockImplementation(() => {
      throw new Error("not configured");
    });
    await expect(bookCoachSession(initialState, formData())).resolves.toEqual({
      status: "error",
      message: "Could not submit booking request.",
    });
  });
});
