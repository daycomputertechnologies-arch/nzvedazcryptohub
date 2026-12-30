"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin/auth";
import { createMenteeAdminClient } from "@/lib/supabase/admin";

export type AdminActionState = { status: "idle" | "success" | "error"; message?: string };

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(["image/png", "image/jpeg", "image/webp", "image/gif"]);

function imageValidationError(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) return "Images must be PNG, JPEG, WebP or GIF.";
  if (file.size > MAX_IMAGE_BYTES) return "Each image must be 5 MB or smaller.";
  return null;
}

function text(formData: FormData, key: string): string {
  const v = formData.get(key);
  return typeof v === "string" ? v.trim() : "";
}

function isValidHttpUrl(value: string): boolean {
  try {
    const u = new URL(value);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

export async function addAdminAction(_prev: AdminActionState, formData: FormData): Promise<AdminActionState> {
  try {
    const ctx = await requireAdmin();
    const email = text(formData, "email").toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { status: "error", message: "Enter a valid email." };
    }
    const admin = createMenteeAdminClient();
    const { error } = await admin.from("admins").upsert({ email, added_by: ctx.email }, { onConflict: "email" });
    if (error) return { status: "error", message: `Could not add admin: ${error.message}` };
    revalidatePath("/admin/promotions");
    return { status: "success", message: `Admin added: ${email}` };
  } catch {
    return { status: "error", message: "Admin access required." };
  }
}

function parseDate(value: string): string | null {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString();
}

export async function savePromotionAction(_prev: AdminActionState, formData: FormData): Promise<AdminActionState> {
  try {
    const ctx = await requireAdmin();
    const id = text(formData, "id");
    const title = text(formData, "title");
    const description = text(formData, "description");
    const link = text(formData, "link");
    const audience = text(formData, "audience") === "mentee" ? "mentee" : "general";
    const statusRaw = text(formData, "status");
    const intent = text(formData, "intent");
    const status = intent === "publish" || statusRaw === "published" ? "published" : "draft";
    const eventDate = parseDate(text(formData, "eventDate"));
    const expiresAt = parseDate(text(formData, "expiresAt"));
    const eventDateRaw = text(formData, "eventDate");
    const expiresAtRaw = text(formData, "expiresAt");

    if (!title) return { status: "error", message: "Title is required." };
    if (link && !isValidHttpUrl(link)) return { status: "error", message: "Link must be a valid http(s) URL." };
    if (eventDateRaw && !eventDate) return { status: "error", message: "Event date is invalid." };
    if (expiresAtRaw && !expiresAt) return { status: "error", message: "Expiry date is invalid." };

    const files = formData.getAll("images").filter((v): v is File => v instanceof File && v.size > 0);
    for (const file of files) {
      const fileError = imageValidationError(file);
      if (fileError) return { status: "error", message: fileError };
    }

    const admin = createMenteeAdminClient();
    const payload = {
      title,
      description,
      link: link || null,
      audience,
      status,
      event_date: eventDate,
      expires_at: expiresAt,
      created_by: ctx.email,
      updated_at: new Date().toISOString(),
    };

    let promotionId = id;
    if (id) {
      const { error } = await admin.from("promotions").update(payload).eq("id", id);
      if (error) return { status: "error", message: `Could not update promotion: ${error.message}` };
    } else {
      const { data, error } = await admin.from("promotions").insert(payload).select("id").single();
      if (error || !data) return { status: "error", message: `Could not create promotion: ${error?.message ?? "unknown"}` };
      promotionId = String((data as { id: string }).id);
    }

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-").slice(-120) || "image";
      const path = `${promotionId}/${Date.now()}-${i}-${safeName}`;
      const bytes = Buffer.from(await file.arrayBuffer());
      const { error: uploadError } = await admin.storage.from("promotions").upload(path, bytes, {
        contentType: file.type,
        upsert: false,
      });
      if (uploadError) return { status: "error", message: `Image upload failed: ${uploadError.message}` };
      const { data: pub } = admin.storage.from("promotions").getPublicUrl(path);
      const { error: imgError } = await admin.from("promotion_images").insert({
        promotion_id: promotionId,
        storage_path: path,
        public_url: pub.publicUrl,
        sort_order: Date.now() + i,
      });
      if (imgError) return { status: "error", message: `Could not save image record: ${imgError.message}` };
    }

    revalidatePath("/promotions");
    revalidatePath("/admin/promotions");
    return { status: "success", message: id ? "Promotion updated." : "Promotion created." };
  } catch {
    return { status: "error", message: "Admin access required." };
  }
}

export async function deletePromotionAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = text(formData, "id");
  if (!id) return;
  const admin = createMenteeAdminClient();
  const { data: imgs } = await admin.from("promotion_images").select("storage_path").eq("promotion_id", id);
  const paths = ((imgs ?? []) as Array<Record<string, unknown>>).map((r) => String(r.storage_path ?? "")).filter(Boolean);
  if (paths.length > 0) await admin.storage.from("promotions").remove(paths);
  await admin.from("promotion_images").delete().eq("promotion_id", id);
  await admin.from("promotions").delete().eq("id", id);
  revalidatePath("/promotions");
  revalidatePath("/admin/promotions");
}

export async function setPromotionStatusAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = text(formData, "id");
  const status = text(formData, "status") === "published" ? "published" : "draft";
  if (!id) return;
  const admin = createMenteeAdminClient();
  await admin.from("promotions").update({ status, updated_at: new Date().toISOString() }).eq("id", id);
  revalidatePath("/promotions");
  revalidatePath("/admin/promotions");
}

export async function uploadPromotionImageAction(_prev: AdminActionState, formData: FormData): Promise<AdminActionState> {
  try {
    await requireAdmin();
    const promotionId = text(formData, "promotionId");
    const file = formData.get("image");
    if (!promotionId) return { status: "error", message: "Promotion id missing." };
    if (!(file instanceof File) || file.size === 0) return { status: "error", message: "Choose an image file." };
    const fileError = imageValidationError(file);
    if (fileError) return { status: "error", message: fileError };

    const admin = createMenteeAdminClient();
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-").slice(-120) || "image";
    const path = `${promotionId}/${Date.now()}-${safeName}`;
    const bytes = Buffer.from(await file.arrayBuffer());
    const { error: uploadError } = await admin.storage.from("promotions").upload(path, bytes, {
      contentType: file.type,
      upsert: false,
    });
    if (uploadError) return { status: "error", message: `Image upload failed: ${uploadError.message}` };
    const { data: pub } = admin.storage.from("promotions").getPublicUrl(path);
    const { error: imgError } = await admin.from("promotion_images").insert({
      promotion_id: promotionId,
      storage_path: path,
      public_url: pub.publicUrl,
      sort_order: Date.now(),
    });
    if (imgError) return { status: "error", message: `Could not save image record: ${imgError.message}` };
    revalidatePath("/promotions");
    revalidatePath("/admin/promotions");
    return { status: "success", message: "Image uploaded." };
  } catch {
    return { status: "error", message: "Image upload failed." };
  }
}

export async function deletePromotionImageAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = text(formData, "id");
  const storagePath = text(formData, "storagePath");
  if (!id) return;
  const admin = createMenteeAdminClient();
  if (storagePath) await admin.storage.from("promotions").remove([storagePath]);
  await admin.from("promotion_images").delete().eq("id", id);
  revalidatePath("/promotions");
  revalidatePath("/admin/promotions");
}

export async function addMenteeAllowlistAction(_prev: AdminActionState, formData: FormData): Promise<AdminActionState> {
  try {
    await requireAdmin();
    const email = text(formData, "email").toLowerCase();
    const fullName = text(formData, "fullName").replace(/\s+/g, " ").trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { status: "error", message: "Enter a valid email." };
    if (fullName.length < 2) return { status: "error", message: "Enter full name." };
    const admin = createMenteeAdminClient();
    const { error } = await admin.from("mentee_allowlist").upsert({ email, full_name: fullName }, { onConflict: "email", ignoreDuplicates: true });
    if (error) return { status: "error", message: `Could not save mentee: ${error.message}` };
    revalidatePath("/admin/promotions");
    return { status: "success", message: `Mentee allowlist saved: ${email}` };
  } catch {
    return { status: "error", message: "Admin access required." };
  }
}

export async function uploadMenteeCsvAction(_prev: AdminActionState, formData: FormData): Promise<AdminActionState> {
  try {
    await requireAdmin();
    const file = formData.get("csv");
    if (!(file instanceof File) || file.size === 0) return { status: "error", message: "Choose a CSV file." };
    const raw = await file.text();
    const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (lines.length < 2) return { status: "error", message: "CSV must have header and at least one row." };
    const header = lines[0].split(",").map((h) => h.trim().toLowerCase());
    const emailIdx = header.indexOf("email");
    const nameIdx = header.indexOf("name") !== -1 ? header.indexOf("name") : header.indexOf("full_name");
    if (emailIdx === -1 || nameIdx === -1) return { status: "error", message: "CSV headers must include email and name (or full_name)." };

    const rows: Array<{ email: string; full_name: string }> = [];
    const seen = new Set<string>();
    let duplicates = 0;
    for (const line of lines.slice(1)) {
      const cols = line.split(",").map((c) => c.trim());
      const email = (cols[emailIdx] ?? "").toLowerCase();
      const fullName = (cols[nameIdx] ?? "").replace(/\s+/g, " ").trim();
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { status: "error", message: `Invalid email: ${email || "(empty)"}` };
      if (fullName.length < 2) return { status: "error", message: `Invalid name for ${email}` };
      if (seen.has(email)) { duplicates++; continue; }
      seen.add(email);
      rows.push({ email, full_name: fullName });
    }
    if (rows.length === 0) return { status: "error", message: "No valid rows found." };

    const admin = createMenteeAdminClient();
    const { error } = await admin.from("mentee_allowlist").upsert(rows, { onConflict: "email", ignoreDuplicates: true });
    if (error) return { status: "error", message: `Import failed: ${error.message}` };
    revalidatePath("/admin/promotions");
    return { status: "success", message: `Imported ${rows.length} row(s). Duplicates skipped: ${duplicates}.` };
  } catch {
    return { status: "error", message: "Admin access required." };
  }
}

