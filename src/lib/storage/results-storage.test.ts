import { beforeEach, describe, expect, it, vi } from "vitest";
import { diagnose } from "@/domain/diagnose";
import type { RepeatabilityAssessment } from "@/domain/repeatability";
import type { PersistedResultV1 } from "@/domain/schema";
import { createRecord } from "@/test/fixtures";
import {
  RESULTS_STORAGE_KEY,
  findResult,
  readResults,
  resetMemoryResultsForTests,
  saveResult,
} from "@/lib/storage/results-storage";

const noPrevious: RepeatabilityAssessment = { status: "not_comparable", reasons: [] };

function persisted(id = "saved"): PersistedResultV1 {
  const record = createRecord({ id });
  return { schemaVersion: 1, record, diagnosisSnapshot: diagnose({ current: record, repeatability: noPrevious }) };
}

describe("result storage", () => {
  beforeEach(() => {
    resetMemoryResultsForTests();
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  it("validates and restores a diagnosis snapshot", () => {
    expect(saveResult(persisted())).toBe("saved");
    expect(findResult("saved").result?.record.id).toBe("saved");
    expect(findResult("saved").result?.diagnosisSnapshot.overall).toBe("good");
  });

  it("does not crash on corrupt JSON", () => {
    window.localStorage.setItem(RESULTS_STORAGE_KEY, "{broken");
    const read = readResults();
    expect(read.items).toEqual([]);
    expect(read.discardedInvalidData).toBe(true);
  });

  it("falls back to memory when writes exceed quota", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("quota", "QuotaExceededError");
    });
    expect(saveResult(persisted("memory"))).toBe("memory_only");
    expect(findResult("memory").result?.record.id).toBe("memory");
  });

  it("keeps a new memory-only result ahead of older persisted data", () => {
    expect(saveResult(persisted("older"))).toBe("saved");
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("quota", "QuotaExceededError");
    });
    expect(saveResult(persisted("newer"))).toBe("memory_only");
    expect(readResults().items.map(({ record }) => record.id)).toEqual(["newer", "older"]);
    expect(readResults().storageAvailable).toBe(false);
  });

  it("falls back to memory when localStorage getter throws SecurityError", () => {
    const original = Object.getOwnPropertyDescriptor(window, "localStorage");
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      get: () => {
        throw new DOMException("blocked", "SecurityError");
      },
    });
    expect(saveResult(persisted("blocked"))).toBe("memory_only");
    expect(findResult("blocked").storageAvailable).toBe(false);
    if (original) Object.defineProperty(window, "localStorage", original);
  });

  it("drops unknown schema versions without crashing", () => {
    window.localStorage.setItem(RESULTS_STORAGE_KEY, JSON.stringify([{ ...persisted(), schemaVersion: 2 }]));
    const read = readResults();
    expect(read.items).toEqual([]);
    expect(read.discardedInvalidData).toBe(true);
  });

  it("keeps only the newest 20 results from the last 90 days", () => {
    vi.setSystemTime(new Date("2026-08-17T00:00:00.000Z"));
    for (let index = 0; index < 22; index += 1) {
      const endedAt = new Date(Date.UTC(2026, 7, 16, 0, index)).toISOString();
      saveResult({
        ...persisted(`recent-${index}`),
        record: createRecord({ id: `recent-${index}`, startedAt: endedAt, endedAt }),
      });
    }
    const expiredAt = "2026-05-01T00:00:00.000Z";
    saveResult({
      ...persisted("expired"),
      record: createRecord({ id: "expired", startedAt: expiredAt, endedAt: expiredAt }),
    });
    const items = readResults().items;
    expect(items).toHaveLength(20);
    expect(items.some(({ record }) => record.id === "expired")).toBe(false);
    expect(items[0]?.record.id).toBe("recent-21");
    vi.useRealTimers();
  });
});
