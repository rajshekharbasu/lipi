import type { MemoryEntry, MemoryMap } from "@/lib/types";

export const MEMORY_KEY = "lipi.memory.v1";
export const INTRO_KEY = "lipi.introSeen.v1";
const CAP = 200;

export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface MemoryStore {
  read(): MemoryMap;
  write(map: MemoryMap): void;
  readIntroSeen(): boolean;
  writeIntroSeen(seen: boolean): void;
}

function isEntry(value: unknown): value is MemoryEntry {
  if (typeof value !== "object" || value === null) return false;
  if (!("index" in value) || !("count" in value) || !("lastUsed" in value)) return false;
  return (
    typeof value.index === "number" &&
    typeof value.count === "number" &&
    typeof value.lastUsed === "number"
  );
}

export function parseMemory(raw: string): MemoryMap {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return {};
    const map: MemoryMap = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (isEntry(value)) map[key] = value;
    }
    return map;
  } catch {
    return {};
  }
}

export function recordChoice(map: MemoryMap, core: string, index: number, now: number): MemoryMap {
  const prev = map[core];
  const count = prev && prev.index === index ? prev.count + 1 : 1;
  const next: MemoryMap = {
    ...map,
    [core]: { index, count, lastUsed: now },
  };
  return pruneMemory(next);
}

export function pruneMemory(map: MemoryMap): MemoryMap {
  const entries = Object.entries(map);
  if (entries.length <= CAP) return map;
  const sorted = [...entries].sort((a, b) => a[1].lastUsed - b[1].lastUsed);
  const drop = entries.length - CAP;
  const keep = sorted.slice(drop);
  const next: MemoryMap = {};
  for (const [key, value] of keep) next[key] = value;
  return next;
}

export function lookupMemory(map: MemoryMap, core: string): MemoryEntry | null {
  const entry = map[core];
  if (!entry || entry.count < 2) return null;
  return entry;
}

export function forgetCore(map: MemoryMap, core: string): MemoryMap {
  if (!(core in map)) return map;
  const next = { ...map };
  delete next[core];
  return next;
}

export function createMemoryStore(storage: KeyValueStore | null): MemoryStore {
  let cache: MemoryMap = {};
  let intro = false;
  let persist = storage !== null;

  if (storage) {
    try {
      const raw = storage.getItem(MEMORY_KEY);
      cache = raw ? parseMemory(raw) : {};
      intro = storage.getItem(INTRO_KEY) === "1";
    } catch {
      persist = false;
      cache = {};
      intro = false;
    }
  }

  function save(key: string, value: string) {
    if (!storage || !persist) return;
    try {
      storage.setItem(key, value);
    } catch {
      persist = false;
    }
  }

  return {
    read() {
      return cache;
    },
    write(map) {
      cache = map;
      save(MEMORY_KEY, JSON.stringify(map));
    },
    readIntroSeen() {
      return intro;
    },
    writeIntroSeen(seen) {
      intro = seen;
      save(INTRO_KEY, seen ? "1" : "0");
    },
  };
}

function browserStorage(): KeyValueStore | null {
  if (typeof localStorage === "undefined") return null;
  try {
    const probe = "__lipi_probe__";
    localStorage.setItem(probe, "1");
    localStorage.removeItem(probe);
    return localStorage;
  } catch {
    return null;
  }
}

export const memoryStore: MemoryStore = createMemoryStore(
  typeof window === "undefined" ? null : browserStorage(),
);
