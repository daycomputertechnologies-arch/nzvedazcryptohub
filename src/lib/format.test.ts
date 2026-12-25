import { describe, expect, it } from "vitest";
import {
  formatCompactUsd,
  formatPercent,
  formatPrice,
  formatRelativeTime,
  formatUpdatedAt,
} from "@/lib/format";

describe("formatPrice", () => {
  it("formats prices at or above $1 with two decimals", () => {
    expect(formatPrice(45277)).toBe("$45,277.00");
    expect(formatPrice(1476.34)).toBe("$1,476.34");
  });
  it("formats sub-dollar prices with more precision", () => {
    expect(formatPrice(0.999204)).toBe("$0.9992");
    expect(formatPrice(0.0000123)).toBe("$0.000012");
  });
  it("returns an em dash for invalid numbers", () => {
    expect(formatPrice(Number.NaN)).toBe("—");
  });
});

describe("formatCompactUsd", () => {
  it("formats large values compactly", () => {
    expect(formatCompactUsd(2_400_000_000_000)).toBe("$2.4T");
    expect(formatCompactUsd(95_000_000_000)).toBe("$95B");
  });
});

describe("formatPercent", () => {
  it("adds a plus sign to positive changes and keeps negative sign", () => {
    expect(formatPercent(1.234)).toBe("+1.23%");
    expect(formatPercent(-0.987)).toBe("-0.99%");
  });
  it("formats zero without a sign and null as an em dash", () => {
    expect(formatPercent(0)).toBe("0.00%");
    expect(formatPercent(null)).toBe("—");
  });
});

describe("formatUpdatedAt", () => {
  it("formats a UTC time", () => {
    expect(formatUpdatedAt(new Date("2026-12-22T19:49:00.000Z"))).toBe("19:49 UTC");
  });
});

describe("formatRelativeTime", () => {
  const now = new Date("2026-12-23T12:00:00.000Z");
  it("formats recent times", () => {
    expect(formatRelativeTime("2026-12-23T11:59:40.000Z", now)).toBe("Just now");
    expect(formatRelativeTime("2026-12-23T11:35:00.000Z", now)).toBe("25m ago");
    expect(formatRelativeTime("2026-12-23T09:00:00.000Z", now)).toBe("3h ago");
    expect(formatRelativeTime("2026-12-21T12:00:00.000Z", now)).toBe("2d ago");
  });
  it("falls back to a date for older items and handles missing times", () => {
    expect(formatRelativeTime("2026-11-01T12:00:00.000Z", now)).toBe("1 Nov 2026");
    expect(formatRelativeTime(null, now)).toBe("Time unavailable");
    expect(formatRelativeTime("not-a-date", now)).toBe("Time unavailable");
  });
});
