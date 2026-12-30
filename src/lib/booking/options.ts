export const BOOKING_TOPICS = [
  "Introduction to Academy",
  "Introduction to crypto",
  "Portfolio building",
  "Spot Trading",
  "Derivatives/Futures Trading",
  "Technical Analysis",
  "Fundamental Analysis",
  "Wallet Navigation",
  "BFT & BBFT",
  "Crypto Farming",
  "Risk Management",
  "Trade signals",
  "Portfolio review",
  "General trade guidelines",
] as const;

export type BookingTopic = (typeof BOOKING_TOPICS)[number];

export const BOOKING_TIME_SLOTS = [
  "08:00",
  "09:00",
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
  "18:00",
  "19:00",
  "20:00",
  "21:00",
] as const;

export type BookingTimeSlot = (typeof BOOKING_TIME_SLOTS)[number];

export function isBookingTopic(value: string): value is BookingTopic {
  return (BOOKING_TOPICS as readonly string[]).includes(value);
}

export function isBookingTimeSlot(value: string): value is BookingTimeSlot {
  return (BOOKING_TIME_SLOTS as readonly string[]).includes(value);
}
