import { createMenteeAdminClient } from "@/lib/supabase/admin";

type ExpiredPromotionRow = {
  id: unknown;
  promotion_images?: unknown;
};

type PromotionImageRow = {
  storage_path?: unknown;
};

export type PurgeResult = {
  deletedPromotions: number;
  deletedImages: number;
};

const STORAGE_REMOVE_CHUNK_SIZE = 100;

function extractStoragePaths(rows: ExpiredPromotionRow[]): string[] {
  const paths: string[] = [];
  for (const row of rows) {
    if (!Array.isArray(row.promotion_images)) continue;
    for (const image of row.promotion_images as PromotionImageRow[]) {
      const path = typeof image?.storage_path === "string" ? image.storage_path.trim() : "";
      if (path) paths.push(path);
    }
  }
  return paths;
}

export async function purgeExpiredPromotions(now: Date = new Date()): Promise<PurgeResult> {
  const admin = createMenteeAdminClient();
  const nowIso = now.toISOString();

  const { data, error } = await admin
    .from("promotions")
    .select("id,promotion_images(storage_path)")
    .not("expires_at", "is", null)
    .lte("expires_at", nowIso);
  if (error) throw error;

  const rows = (Array.isArray(data) ? data : []) as ExpiredPromotionRow[];
  const ids = rows
    .map((row) => (typeof row.id === "string" ? row.id : ""))
    .filter(Boolean);
  if (ids.length === 0) {
    return { deletedPromotions: 0, deletedImages: 0 };
  }

  const paths = extractStoragePaths(rows);
  for (let i = 0; i < paths.length; i += STORAGE_REMOVE_CHUNK_SIZE) {
    const chunk = paths.slice(i, i + STORAGE_REMOVE_CHUNK_SIZE);
    const { error: removeError } = await admin.storage.from("promotions").remove(chunk);
    if (removeError) throw removeError;
  }

  const { error: deleteError } = await admin.from("promotions").delete().in("id", ids);
  if (deleteError) throw deleteError;

  return { deletedPromotions: ids.length, deletedImages: paths.length };
}
