import { describe, expect, it } from "vitest";
import { diagnose } from "@/domain/diagnose";
import { assessRepeatability } from "@/domain/repeatability";
import type { RepeatabilityAssessment } from "@/domain/repeatability";
import { buildResultViewModel } from "@/domain/view-model";
import { createRecord } from "@/test/fixtures";

const noPrevious: RepeatabilityAssessment = {
  status: "not_comparable",
  reasons: ["比較できる前回結果がありません。"],
};

describe("deterministic diagnosis", () => {
  it.each([
    ["browsing", 1, 5],
    ["video", 2.5, 5],
    ["video_call", 1.8, 4],
    ["gaming", 5, 15],
    ["multiple_devices", 10, 25],
  ] as const)("checks download boundaries for %s", (id, poorBoundary, goodBoundary) => {
    const statusAt = (downloadMbps: number) => {
      const record = createRecord({ metrics: { downloadMbps } });
      return diagnose({ current: record, repeatability: noPrevious }).useCases.find((item) => item.id === id)?.status;
    };
    expect(statusAt(poorBoundary - 0.001)).toBe("poor");
    expect(statusAt(poorBoundary)).toBe("unstable");
    expect(statusAt(poorBoundary + 0.001)).toBe("unstable");
    expect(statusAt(goodBoundary - 0.001)).toBe("unstable");
    expect(statusAt(goodBoundary)).toBe("good");
    expect(statusAt(goodBoundary + 0.001)).toBe("good");
  });

  it("produces one good status source for the fixed good fixture", () => {
    const record = createRecord();
    const diagnosis = diagnose({ current: record, repeatability: noPrevious });
    const view = buildResultViewModel(record, diagnosis);
    expect(diagnosis.overall).toBe("good");
    expect(diagnosis.useCases.every(({ status }) => status === "good")).toBe(true);
    expect(view.useCases.map(({ status }) => status)).toEqual(diagnosis.useCases.map(({ status }) => status));
  });

  it("detects loaded latency degradation without naming a router as the cause", () => {
    const record = createRecord({ metrics: { idleLatencyMs: 20, downloadLoadedLatencyMs: 250 } });
    const diagnosis = diagnose({ current: record, repeatability: noPrevious });
    const finding = diagnosis.findings.find(({ code }) => code === "download_queue_delay");
    expect(diagnosis.overall).toBe("poor");
    expect(finding?.observation).toContain("230 ms");
    expect(finding?.observation).not.toContain("原因はルーター");
    expect(finding?.candidateCauses.length).toBeGreaterThan(1);
  });

  it("does not mark video calls good when upload is missing", () => {
    const record = createRecord({ status: "partial", metrics: { uploadMbps: null } });
    const diagnosis = diagnose({ current: record, repeatability: noPrevious });
    const calls = diagnosis.useCases.find(({ id }) => id === "video_call");
    expect(calls?.status).toBe("unknown");
    expect(calls?.missingMetricKeys).toContain("uploadMbps");
  });

  it("keeps a known poor result above unknown when another required metric is missing", () => {
    const record = createRecord({ status: "partial", metrics: { downloadMbps: 1, uploadMbps: null } });
    const calls = diagnose({ current: record, repeatability: noPrevious }).useCases.find(({ id }) => id === "video_call");
    expect(calls?.status).toBe("poor");
    expect(calls?.missingMetricKeys).toContain("uploadMbps");
  });

  it("distinguishes unmeasured packet loss from measured zero in the view", () => {
    const missing = createRecord({ metrics: { packetLossPercent: null } });
    const measured = createRecord({ metrics: { packetLossPercent: 0 } });
    const missingView = buildResultViewModel(missing, diagnose({ current: missing, repeatability: noPrevious }));
    const measuredView = buildResultViewModel(measured, diagnose({ current: measured, repeatability: noPrevious }));
    expect(missingView.metrics.find(({ key }) => key === "packetLossPercent")?.value).toBe("未計測");
    expect(measuredView.metrics.find(({ key }) => key === "packetLossPercent")?.value).toBe("0.0 %");
  });

  it("only gives high measurement confidence to a consistent comparable repeat", () => {
    const previous = createRecord({ id: "previous", endedAt: "2026-08-16T12:00:00.000Z" });
    const current = createRecord({ id: "current", endedAt: "2026-08-16T12:10:00.000Z" });
    const repeatability = assessRepeatability(current, previous);
    expect(repeatability.status).toBe("consistent");
    expect(diagnose({ current, repeatability }).measurementConfidence).toBe("high");
    expect(diagnose({ current, repeatability: noPrevious }).measurementConfidence).toBe("medium");
  });
});
