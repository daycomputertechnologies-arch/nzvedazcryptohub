import { createMenteeAdminClient } from "@/lib/supabase/admin";

export type PromotionAudience = "general" | "mentee";
export type PromotionStatus = "draft" | "published";

export type PromotionImage = {
  id: string;
  publicUrl: string;
  storagePath: string;
};

export type Promotion = {
  id: string;
  title: string;
  description: string;
  link: string | null;
  audience: PromotionAudience;
  status: PromotionStatus;
  eventDate: string | null;
  expiresAt: string | null;
  createdAt: string;
  images: PromotionImage[];
};

type PromotionRow = {
  id: unknown;
  title: unknown;
  description: unknown;
  link: unknown;
  audience: unknown;
  status: unknown;
  event_date: unknown;
  expires_at: unknown;
  created_at: unknown;
  promotion_images?: unknown;
};

function mapImages(value: unknown): PromotionImage[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((row) => row as Record<string, unknown>)
    .map((row) => ({
      image: {
        id: String(row.id ?? ""),
        publicUrl: String(row.public_url ?? ""),
        storagePath: String(row.storage_path ?? ""),
      },
      sortOrder: typeof row.sort_order === "number" ? row.sort_order : 0,
    }))
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map(({ image }) => image);
}

function mapPromotion(row: PromotionRow): Promotion {
  return {
    id: String(row.id ?? ""),
    title: String(row.title ?? ""),
    description: String(row.description ?? ""),
    link: typeof row.link === "string" && row.link.trim() ? row.link : null,
    audience: row.audience === "mentee" ? "mentee" : "general",
    status: row.status === "published" ? "published" : "draft",
    eventDate: typeof row.event_date === "string" ? row.event_date : null,
    expiresAt: typeof row.expires_at === "string" ? row.expires_at : null,
    createdAt: typeof row.created_at === "string" ? row.created_at : "",
    images: mapImages(row.promotion_images),
  };
}

const PROMOTION_SELECT =
  "id,title,description,link,audience,status,event_date,expires_at,created_at,promotion_images(id,public_url,storage_path,sort_order)";

export async function listPublishedPromotions(audience: PromotionAudience[]): Promise<Promotion[]> {
  try {
    const admin = createMenteeAdminClient();
    const now = new Date().toISOString();
    const { data, error } = await admin
      .from("promotions")
      .select(PROMOTION_SELECT)
      .eq("status", "published")
      .in("audience", audience)
      .or(`expires_at.is.null,expires_at.gt.${now}`)
      .order("event_date", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false });
    if (error || !Array.isArray(data)) return [];
    return (data as PromotionRow[]).map(mapPromotion);
  } catch {
    return [];
  }
}

export async function listAllPromotions(): Promise<Promotion[]> {
  const admin = createMenteeAdminClient();
  const { data, error } = await admin
    .from("promotions")
    .select(PROMOTION_SELECT)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return ((data ?? []) as PromotionRow[]).map(mapPromotion);
}

export async function listAdmins(): Promise<Array<{ email: string; createdAt: string }>> {
  const admin = createMenteeAdminClient();
  const { data, error } = await admin.from("admins").select("email,created_at").order("created_at", { ascending: true });
  if (error) throw error;
  return ((data ?? []) as Array<Record<string, unknown>>).map((row) => ({ email: String(row.email ?? ""), createdAt: String(row.created_at ?? "") }));
}

export type CoachBooking = {
  id: string;
  bookingRef: string;
  coachRole: string;
  coachEmail: string;
  topic: string;
  timeSlot: string;
  menteeEmail: string;
  menteePhone: string;
  status: string;
  createdAt: string;
};

export async function listCoachBookings(): Promise<CoachBooking[]> {
  const admin = createMenteeAdminClient();
  const { data, error } = await admin
    .from("coach_bookings")
    .select("id,booking_ref,coach_role,coach_email,topic,time_slot,mentee_email,mentee_phone,status,created_at")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return ((data ?? []) as Array<Record<string, unknown>>).map((row) => ({
    id: String(row.id ?? ""),
    bookingRef: String(row.booking_ref ?? ""),
    coachRole: String(row.coach_role ?? ""),
    coachEmail: String(row.coach_email ?? ""),
    topic: String(row.topic ?? ""),
    timeSlot: String(row.time_slot ?? ""),
    menteeEmail: String(row.mentee_email ?? ""),
    menteePhone: String(row.mentee_phone ?? ""),
    status: String(row.status ?? ""),
    createdAt: String(row.created_at ?? ""),
  }));
}
