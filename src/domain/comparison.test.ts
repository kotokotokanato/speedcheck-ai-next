import { describe, expect, it } from "vitest";
import { compareMetric, compareRecords } from "@/domain/comparison";
import { createRecord } from "@/test/fixtures";

describe("record comparison", () => {
  it("uses the correct improvement direction", () => {
    expect(compareMetric("downloadMbps", 10, 20)).toBe("improved");
    expect(compareMetric("idleLatencyMs", 100, 50)).toBe("improved");
    expect(compareMetric("idleLatencyMs", 50, 100)).toBe("worse");
    expect(compareMetric("uploadMbps", null, 10)).toBe("unknown");
  });

  it("treats small differences as almost the same and flags changed conditions", () => {
    expect(compareMetric("downloadMbps", 100, 104)).toBe("same");
    const comparison = compareRecords(
      createRecord({ id: "a", mode: "standard" }),
      createRecord({ id: "b", mode: "light", context: { accessType: "unknown", connectionType: "ethernet", purpose: "general" } }),
    );
    expect(comparison.differentMode).toBe(true);
    expect(comparison.differentConnection).toBe(true);
  });
});
