import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  createMenteeAdminClient: vi.fn(),
}));

vi.mock("@/lib/supabase/admin", () => ({
  createMenteeAdminClient: mocks.createMenteeAdminClient,
}));

import { purgeExpiredPromotions } from "./cleanup";

type SetupOptions = {
  rows?: unknown[];
  selectError?: { message: string } | null;
  removeError?: { message: string } | null;
  deleteError?: { message: string } | null;
};

function setupAdmin(options: SetupOptions = {}) {
  const remove = vi.fn().mockResolvedValue({ error: options.removeError ?? null });
  const storageFrom = vi.fn(() => ({ remove }));
  const lte = vi.fn().mockResolvedValue({
    data: options.rows ?? [],
    error: options.selectError ?? null,
  });
  const not = vi.fn(() => ({ lte }));
  const select = vi.fn(() => ({ not }));
  const delIn = vi.fn().mockResolvedValue({ error: options.deleteError ?? null });
  const del = vi.fn(() => ({ in: delIn }));
  const from = vi.fn((table: string) => {
    if (table === "promotions") return { select, delete: del };
    return {};
  });

  mocks.createMenteeAdminClient.mockReturnValue({
    from,
    storage: { from: storageFrom },
  });

  return { from, select, not, lte, del, delIn, storageFrom, remove };
}

beforeEach(() => {
  mocks.createMenteeAdminClient.mockReset();
});

describe("purgeExpiredPromotions", () => {
  it("queries only expired promotions and does nothing when none exist", async () => {
    const admin = setupAdmin();
    const now = new Date("2027-01-02T12:00:00.000Z");

    await expect(purgeExpiredPromotions(now)).resolves.toEqual({
      deletedPromotions: 0,
      deletedImages: 0,
    });

    expect(admin.from).toHaveBeenCalledWith("promotions");
    expect(admin.not).toHaveBeenCalledWith("expires_at", "is", null);
    expect(admin.lte).toHaveBeenCalledWith("expires_at", now.toISOString());
    expect(admin.storageFrom).not.toHaveBeenCalled();
    expect(admin.del).not.toHaveBeenCalled();
  });

  it("removes stored images then deletes expired promotion rows", async () => {
    const admin = setupAdmin({
      rows: [
        {
          id: "promo-1",
          promotion_images: [
            { storage_path: "promo-1/a.png" },
            { storage_path: "promo-1/b.png" },
          ],
        },
        { id: "promo-2", promotion_images: [] },
      ],
    });

    await expect(purgeExpiredPromotions()).resolves.toEqual({
      deletedPromotions: 2,
      deletedImages: 2,
    });

    expect(admin.storageFrom).toHaveBeenCalledWith("promotions");
    expect(admin.remove).toHaveBeenCalledWith(["promo-1/a.png", "promo-1/b.png"]);
    expect(admin.del).toHaveBeenCalled();
    expect(admin.delIn).toHaveBeenCalledWith("id", ["promo-1", "promo-2"]);
  });

  it("does not delete rows when storage cleanup fails", async () => {
    const admin = setupAdmin({
      rows: [{ id: "promo-1", promotion_images: [{ storage_path: "promo-1/a.png" }] }],
      removeError: { message: "storage down" },
    });

    await expect(purgeExpiredPromotions()).rejects.toEqual({ message: "storage down" });
    expect(admin.del).not.toHaveBeenCalled();
  });
});
