import { diagnose } from "@/domain/diagnose";
import { normalizeMeasurement } from "@/domain/normalize";
import { assessRepeatability } from "@/domain/repeatability";
import type { PersistedResultV1, SpeedTestRecordV1 } from "@/domain/schema";
import type { MeasurementConfig, RawMeasurementResult } from "@/lib/measurement/types";
import { saveResult } from "@/lib/storage/results-storage";

export function finalizeAndSaveResult(input: {
  raw: RawMeasurementResult;
  status: "complete" | "partial";
  config: MeasurementConfig;
  previous?: SpeedTestRecordV1 | null;
  id?: string;
  startedAt: string;
  endedAt: string;
}): { persisted: PersistedResultV1; storageStatus: "saved" | "memory_only" } {
  const id = input.id ?? crypto.randomUUID();
  const record = normalizeMeasurement(input.raw, {
    id,
    startedAt: input.startedAt,
    endedAt: input.endedAt,
    status: input.status,
    config: input.config,
  });
  const repeatability = assessRepeatability(record, input.previous);
  const diagnosisSnapshot = diagnose({ current: record, repeatability });
  const persisted: PersistedResultV1 = { schemaVersion: 1, record, diagnosisSnapshot };
  return { persisted, storageStatus: saveResult(persisted) };
}
