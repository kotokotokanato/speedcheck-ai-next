import {
  persistedResultV1Schema,
  type PersistedResultV1,
} from "@/domain/schema";

export const RESULTS_STORAGE_KEY = "speedcheckai:v1:results";
const MAX_RESULTS = 20;
const MAX_AGE_MS = 90 * 24 * 60 * 60 * 1000;

let memoryResults: PersistedResultV1[] = [];
let memoryStorageWritable = true;
let memoryDiscardedInvalidData = false;

export type StorageReadResult = {
  items: PersistedResultV1[];
  storageAvailable: boolean;
  discardedInvalidData: boolean;
};

function getLocalStorage(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function trim(items: PersistedResultV1[], now = Date.now()): PersistedResultV1[] {
  return items
    .filter((item) => {
      const endedAt = new Date(item.record.endedAt).getTime();
      return Number.isFinite(endedAt) && now - endedAt <= MAX_AGE_MS;
    })
    .sort((a, b) => new Date(b.record.endedAt).getTime() - new Date(a.record.endedAt).getTime())
    .slice(0, MAX_RESULTS);
}

function safeWrite(storage: Storage, items: PersistedResultV1[]): boolean {
  try {
    storage.setItem(RESULTS_STORAGE_KEY, JSON.stringify(items));
    return true;
  } catch {
    return false;
  }
}

export function readResults(): StorageReadResult {
  const storage = getLocalStorage();
  if (!storage) return { items: trim(memoryResults), storageAvailable: false, discardedInvalidData: memoryDiscardedInvalidData };
  if (!memoryStorageWritable) {
    return { items: trim(memoryResults), storageAvailable: false, discardedInvalidData: memoryDiscardedInvalidData };
  }

  let raw: string | null;
  try {
    raw = storage.getItem(RESULTS_STORAGE_KEY);
  } catch {
    return { items: trim(memoryResults), storageAvailable: false, discardedInvalidData: memoryDiscardedInvalidData };
  }
  if (!raw) return { items: trim(memoryResults), storageAvailable: memoryStorageWritable, discardedInvalidData: memoryDiscardedInvalidData };

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) throw new Error("invalid-container");
    let discardedInvalidData = false;
    const valid = parsed.flatMap((candidate) => {
      const result = persistedResultV1Schema.safeParse(candidate);
      if (!result.success) {
        discardedInvalidData = true;
        return [];
      }
      return [result.data];
    });
    const items = trim(valid);
    memoryResults = items;
    memoryDiscardedInvalidData = memoryDiscardedInvalidData || discardedInvalidData;
    if (discardedInvalidData || items.length !== valid.length) safeWrite(storage, items);
    return { items, storageAvailable: memoryStorageWritable, discardedInvalidData: memoryDiscardedInvalidData };
  } catch {
    memoryDiscardedInvalidData = true;
    try {
      storage.removeItem(RESULTS_STORAGE_KEY);
    } catch {
      // A failed cleanup must not prevent the current result from being shown.
    }
    return { items: trim(memoryResults), storageAvailable: memoryStorageWritable, discardedInvalidData: true };
  }
}

export function saveResult(candidate: PersistedResultV1): "saved" | "memory_only" {
  const parsed = persistedResultV1Schema.parse(candidate);
  const current = readResults().items.filter((item) => item.record.id !== parsed.record.id);
  memoryResults = trim([parsed, ...current]);
  const storage = getLocalStorage();
  if (storage && safeWrite(storage, memoryResults)) {
    memoryStorageWritable = true;
    memoryDiscardedInvalidData = false;
    return "saved";
  }
  memoryStorageWritable = false;
  return "memory_only";
}

export function findResult(id?: string | null): {
  result: PersistedResultV1 | null;
  storageAvailable: boolean;
  discardedInvalidData: boolean;
} {
  const read = readResults();
  return {
    result: id ? read.items.find((item) => item.record.id === id) ?? null : read.items[0] ?? null,
    storageAvailable: read.storageAvailable,
    discardedInvalidData: read.discardedInvalidData,
  };
}

export function removeResult(id: string): boolean {
  memoryResults = readResults().items.filter((item) => item.record.id !== id);
  const storage = getLocalStorage();
  if (storage && safeWrite(storage, memoryResults)) return true;
  memoryStorageWritable = false;
  return false;
}

export function clearResults(): boolean {
  memoryResults = [];
  const storage = getLocalStorage();
  if (!storage) return false;
  try {
    storage.removeItem(RESULTS_STORAGE_KEY);
    return true;
  } catch {
    memoryStorageWritable = false;
    return false;
  }
}

export function resetMemoryResultsForTests(): void {
  memoryResults = [];
  memoryStorageWritable = true;
  memoryDiscardedInvalidData = false;
}
