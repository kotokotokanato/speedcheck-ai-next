import { describe, expect, it, vi } from "vitest";
import { ANALYTICS_EVENT_NAMES, analyticsEventSchema, createAnalytics } from "@/lib/analytics/events";

describe("analytics adapter", () => {
  it("supports every required event through one provider boundary", () => {
    const track = vi.fn();
    const analytics = createAnalytics({ track });
    for (const name of ANALYTICS_EVENT_NAMES) analytics.track({ name, payload: {} });
    expect(track).toHaveBeenCalledTimes(ANALYTICS_EVENT_NAMES.length);
  });

  it.each(["ip", "SSID", "email", "userAgent", "urlQuery", "exception", "resultId", "rawSpeed"])(
    "rejects forbidden payload key %s",
    (key) => {
      expect(analyticsEventSchema.safeParse({ name: "measurement_failed", payload: { [key]: "secret" } }).success).toBe(false);
    },
  );

  it("accepts coarse buckets instead of raw metrics", () => {
    expect(analyticsEventSchema.safeParse({ name: "measurement_completed", payload: { mode: "standard", downloadBucket: "50-100", latencyBucket: "20-50" } }).success).toBe(true);
  });
});
