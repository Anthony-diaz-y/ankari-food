const LIMA_TIME_ZONE = "America/Lima";

const formatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: LIMA_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Today's calendar date in Lima as YYYY-MM-DD. */
export function todayInLima(now: Date = new Date()): string {
  return formatter.format(now);
}

/** True when the YYYY-MM-DD date is earlier than today in Lima. */
export function isBeforeTodayInLima(
  date: string,
  now: Date = new Date(),
): boolean {
  // ISO dates compare correctly as strings.
  return date < todayInLima(now);
}
