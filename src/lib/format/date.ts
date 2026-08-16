export function formatLocalTimestamp(
  isoTimestamp: string,
  locale = "ja-JP",
  timeZone?: string,
): string {
  return new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
    ...(timeZone ? { timeZone } : {}),
  }).format(new Date(isoTimestamp));
}
