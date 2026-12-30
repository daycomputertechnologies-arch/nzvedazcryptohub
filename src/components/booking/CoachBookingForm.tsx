"use client";

import { useActionState } from "react";
import { bookCoachSession, type BookingState } from "@/components/booking/CoachBookingAction";
import {
  BOOKING_TOPICS,
  BOOKING_TIME_SLOTS,
  type BookingTimeSlot,
  type BookingTopic,
} from "@/lib/booking/options";

export type Topic = BookingTopic;
export type TimeSlot = BookingTimeSlot;

const topics = BOOKING_TOPICS;
const timeSlots = BOOKING_TIME_SLOTS;

interface Coach {
  role: string;
  email?: string;
}

interface BookingFormProps {
  coaches: Coach[];
}

const initialState: BookingState = { status: "idle" };

export function CoachBookingForm({ coaches }: BookingFormProps) {
  const [state, formAction, pending] = useActionState(bookCoachSession, initialState);

  return (
    <form action={formAction} className="rounded-2xl border border-border bg-surface/70 p-6 max-w-md mx-auto">
      <h3 className="text-lg font-semibold text-text mb-6">Book Coaching Session</h3>

      <div className="space-y-4 mb-6">
        <label className="block text-sm font-medium text-text-secondary mb-2" htmlFor="booking-email">
          Your email
        </label>
        <input
          id="booking-email"
          name="menteeEmail"
          type="email"
          placeholder="mentee@email.com"
          required
          disabled={pending}
          className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm text-text"
        />
      </div>

      <div className="space-y-4 mb-6">
        <label className="block text-sm font-medium text-text-secondary mb-2" htmlFor="booking-phone">
          WhatsApp phone number
        </label>
        <input
          id="booking-phone"
          name="menteePhone"
          type="tel"
          placeholder="+27 82 123 4567"
          required
          disabled={pending}
          className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm text-text"
        />
      </div>

      <div className="space-y-4">
        <label className="block text-sm font-medium text-text-secondary mb-2" htmlFor="booking-coach">
          Select coach
        </label>
        <select
          id="booking-coach"
          name="coachEmail"
          defaultValue=""
          required
          disabled={pending}
          className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm text-text"
        >
          <option value="">Choose a coach</option>
          {coaches.map((coach) => (
            <option key={coach.email ?? coach.role} value={coach.email ?? ""}>
              {coach.role}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-4 mt-4">
        <label className="block text-sm font-medium text-text-secondary mb-2" htmlFor="booking-topic">
          Select topic
        </label>
        <select
          id="booking-topic"
          name="topic"
          defaultValue=""
          required
          disabled={pending}
          className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm text-text"
        >
          <option value="">Choose a topic</option>
          {topics.map((topic) => (
            <option key={topic} value={topic}>
              {topic}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-4 mt-4">
        <label className="block text-sm font-medium text-text-secondary mb-2" htmlFor="booking-time">
          Select time
        </label>
        <select
          id="booking-time"
          name="timeSlot"
          defaultValue=""
          required
          disabled={pending}
          className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm text-text"
        >
          <option value="">Select time</option>
          {timeSlots.map((slot) => (
            <option key={slot} value={slot}>
              {slot}
            </option>
          ))}
        </select>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="w-full mt-6 rounded-lg bg-gradient-to-r from-brand-blue to-brand-teal px-4 py-3 text-lg font-medium text-bg disabled:opacity-50"
      >
        {pending ? "Booking..." : "Book Session"}
      </button>

      {state.status === "success" && state.message && (
        <div className="mt-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4" role="status">
          <p className="text-emerald-300 font-medium">Booking submitted</p>
          <p className="text-sm text-emerald-300/80">{state.message}</p>
        </div>
      )}
      {state.status === "error" && state.message && (
        <p className="mt-4 rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-300" role="alert">
          {state.message}
        </p>
      )}
    </form>
  );
}
