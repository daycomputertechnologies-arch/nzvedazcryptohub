"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { createMenteeAdminClient } from "@/lib/supabase/admin";
import { coaches } from "@/content/team";
import { isBookingTimeSlot, isBookingTopic } from "@/lib/booking/options";

export type BookingState = {
  status: "idle" | "success" | "error";
  message?: string;
};

function field(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export async function bookCoachSession(
  _prev: BookingState,
  formData: FormData,
): Promise<BookingState> {
  try {
    const coachEmail = field(formData, "coachEmail").toLowerCase();
    const topic = field(formData, "topic");
    const timeSlot = field(formData, "timeSlot");
    const menteeEmail = field(formData, "menteeEmail").toLowerCase();
    const menteePhone = field(formData, "menteePhone");

    if (menteeEmail.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(menteeEmail)) {
      return { status: "error", message: "Enter a valid email address." };
    }
    const phoneDigits = menteePhone.replace(/[^0-9]/g, "");
    if (menteePhone.length > 30 || phoneDigits.length < 7) {
      return { status: "error", message: "Enter a valid WhatsApp phone number." };
    }
    const coach = coaches.find((c) => c.email?.toLowerCase() === coachEmail);
    if (!coach) {
      return { status: "error", message: "Choose a valid coach." };
    }
    if (!isBookingTopic(topic)) {
      return { status: "error", message: "Choose a topic." };
    }
    if (!isBookingTimeSlot(timeSlot)) {
      return { status: "error", message: "Choose a time slot." };
    }

    const admin = createMenteeAdminClient();
    const bookingRef = `BK-${Date.now().toString(36).toUpperCase()}-${randomBytes(2).toString("hex").toUpperCase()}`;

    const { error } = await admin.from("coach_bookings").insert({
      booking_ref: bookingRef,
      coach_email: coach.email,
      coach_role: coach.role,
      topic,
      time_slot: timeSlot,
      mentee_email: menteeEmail,
      mentee_phone: menteePhone,
      status: "pending",
    });

    if (error) {
      return { status: "error", message: "Could not submit booking request. Try again." };
    }

    revalidatePath("/admin/bookings");
    return {
      status: "success",
      message: `Booking request ${bookingRef} submitted for ${coach.role} (${topic}) at ${timeSlot}. Admin will confirm.`,
    };
  } catch {
    return { status: "error", message: "Could not submit booking request." };
  }
}
