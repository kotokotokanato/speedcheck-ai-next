import { describe, expect, it } from "vitest";
import { formatLocalTimestamp } from "@/lib/format/date";

describe("local timestamp formatting", () => {
  it("converts an ISO instant to the requested local timezone exactly once", () => {
    const formatted = formatLocalTimestamp("2026-08-16T12:00:00.000Z", "ja-JP", "Asia/Tokyo");
    expect(formatted).toContain("2026/08/16");
    expect(formatted).toContain("21:00");
  });
});
