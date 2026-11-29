import { describe, expect, it } from "vitest";
import { isBeforeTodayInLima, todayInLima } from "./lima-date";

describe("todayInLima", () => {
  it("uses the Lima calendar day, not UTC (UTC-5)", () => {
    // 2026-06-16 03:00 UTC is still 2026-06-15 22:00 in Lima.
    expect(todayInLima(new Date("2026-06-16T03:00:00Z"))).toBe("2026-06-15");
    expect(todayInLima(new Date("2026-06-16T05:00:00Z"))).toBe("2026-06-16");
  });
});

describe("isBeforeTodayInLima", () => {
  const now = new Date("2026-06-16T03:00:00Z"); // Lima: 2026-06-15

  it("rejects dates before today in Lima", () => {
    expect(isBeforeTodayInLima("2026-06-14", now)).toBe(true);
  });

  it("accepts today in Lima even when UTC already moved on", () => {
    expect(isBeforeTodayInLima("2026-06-15", now)).toBe(false);
  });

  it("accepts future dates", () => {
    expect(isBeforeTodayInLima("2026-06-16", now)).toBe(false);
    expect(isBeforeTodayInLima("2027-01-01", now)).toBe(false);
  });
});
