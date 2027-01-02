import { afterEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  purgeExpiredPromotions: vi.fn(),
}));

vi.mock("@/lib/promotions/cleanup", () => ({
  purgeExpiredPromotions: mocks.purgeExpiredPromotions,
}));

import { GET } from "./route";

const URL = "http://localhost/api/cron/purge-expired-promotions";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  mocks.purgeExpiredPromotions.mockReset();
});

describe("GET /api/cron/purge-expired-promotions", () => {
  it("returns 500 when CRON_SECRET is not configured", async () => {
    vi.stubEnv("CRON_SECRET", "");
    const response = await GET(new Request(URL));

    expect(response.status).toBe(500);
    expect(mocks.purgeExpiredPromotions).not.toHaveBeenCalled();
  });

  it("returns 401 when the bearer secret does not match", async () => {
    vi.stubEnv("CRON_SECRET", "expected-secret");
    const response = await GET(
      new Request(URL, { headers: { authorization: "Bearer wrong-secret" } }),
    );

    expect(response.status).toBe(401);
    expect(mocks.purgeExpiredPromotions).not.toHaveBeenCalled();
  });

  it("purges expired promotions when authorized", async () => {
    vi.stubEnv("CRON_SECRET", "expected-secret");
    mocks.purgeExpiredPromotions.mockResolvedValue({
      deletedPromotions: 2,
      deletedImages: 3,
    });

    const response = await GET(
      new Request(URL, { headers: { authorization: "Bearer expected-secret" } }),
    );

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      deletedPromotions: 2,
      deletedImages: 3,
    });
    expect(mocks.purgeExpiredPromotions).toHaveBeenCalledTimes(1);
  });

  it("returns 500 when cleanup fails", async () => {
    vi.stubEnv("CRON_SECRET", "expected-secret");
    mocks.purgeExpiredPromotions.mockRejectedValue(new Error("database down"));
    vi.spyOn(console, "error").mockImplementation(() => {});

    const response = await GET(
      new Request(URL, { headers: { authorization: "Bearer expected-secret" } }),
    );

    expect(response.status).toBe(500);
    await expect(response.json()).resolves.toEqual({
      error: "Could not purge expired promotions.",
    });
  });
});
