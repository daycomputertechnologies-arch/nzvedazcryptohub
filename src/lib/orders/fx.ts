export type FxRate = { usdZar: number; source: string; fetchedAt: string };

export async function getUsdZarRate(): Promise<FxRate | null> {
  try {
    const res = await fetch("https://api.frankfurter.app/latest?from=USD&to=ZAR", { next: { revalidate: 300 } });
    if (!res.ok) return null;
    const data = await res.json() as { rates?: { ZAR?: number } };
    const usdZar = data?.rates?.ZAR;
    if (typeof usdZar !== "number" || !Number.isFinite(usdZar) || usdZar <= 0) return null;
    return { usdZar, source: "frankfurter.app", fetchedAt: new Date().toISOString() };
  } catch {
    return null;
  }
}
