import { z } from "zod";

export const ANALYTICS_EVENT_NAMES = [
  "measurement_started",
  "measurement_completed",
  "measurement_failed",
  "measurement_cancelled",
  "result_viewed",
  "free_fix_viewed",
  "retest_started",
  "comparison_viewed",
  "history_opened",
  "share_completed",
  "affiliate_impression",
  "affiliate_click",
  "guide_cta_clicked",
] as const;

const primitiveSchema = z.union([z.string().max(100), z.number().finite(), z.boolean(), z.null()]);
const forbiddenKey = /(?:ip|location|ssid|email|user.?agent|url|query|exception|result.?id|timestamp|raw)/i;

export const analyticsEventSchema = z.object({
  name: z.enum(ANALYTICS_EVENT_NAMES),
  payload: z.record(z.string().max(50), primitiveSchema).superRefine((payload, context) => {
    for (const key of Object.keys(payload)) {
      if (forbiddenKey.test(key)) {
        context.addIssue({ code: "custom", message: `Forbidden analytics key: ${key}` });
      }
    }
    if (Object.keys(payload).length > 8) {
      context.addIssue({ code: "custom", message: "Analytics payloads are limited to 8 fields." });
    }
  }),
});

export type AnalyticsEvent = z.infer<typeof analyticsEventSchema>;

export interface AnalyticsProvider {
  track(event: AnalyticsEvent): Promise<void> | void;
}

export class NoopAnalyticsProvider implements AnalyticsProvider {
  track(event: AnalyticsEvent): void {
    void event;
    // Intentionally disabled until a provider and its privacy/release checks are approved.
  }
}

export function createAnalytics(provider: AnalyticsProvider = new NoopAnalyticsProvider()) {
  return {
    track(candidate: AnalyticsEvent): void {
      const event = analyticsEventSchema.parse(candidate);
      void provider.track(event);
    },
  };
}

export const analytics = createAnalytics();
