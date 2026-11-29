import { describe, expect, it } from "vitest";
import {
  createMemoryStore,
  forgetCore,
  lookupMemory,
  parseMemory,
  recordChoice,
  type KeyValueStore,
} from "@/lib/memory";
import type { MemoryMap } from "@/lib/types";

function memoryStorage(initial: Record<string, string> = {}): KeyValueStore & { data: Record<string, string> } {
  const data = { ...initial };
  return {
    data,
    getItem(key) {
      return data[key] ?? null;
    },
    setItem(key, value) {
      data[key] = value;
    },
    removeItem(key) {
      delete data[key];
    },
  };
}

describe("memory", () => {
  it("remembers a reading only after the same choice twice", () => {
    let map: MemoryMap = {};
    map = recordChoice(map, "main", 0, 1);
    expect(map.main?.count).toBe(1);
    expect(lookupMemory(map, "main")).toBeNull();
    map = recordChoice(map, "main", 0, 2);
    expect(lookupMemory(map, "main")?.index).toBe(0);
    map = recordChoice(map, "main", 1, 3);
    expect(map.main?.count).toBe(1);
    expect(lookupMemory(map, "main")).toBeNull();
  });

  it("drops the least recently used entry past 200", () => {
    let map: MemoryMap = {};
    for (let i = 0; i < 201; i += 1) {
      map = recordChoice(map, `w${i}`, 0, i);
    }
    expect(Object.keys(map)).toHaveLength(200);
    expect(map.w0).toBeUndefined();
    expect(map.w200?.lastUsed).toBe(200);
  });

  it("round-trips through storage", () => {
    const storage = memoryStorage();
    const store = createMemoryStore(storage);
    store.write(recordChoice(store.read(), "kal", 0, 5));
    const again = createMemoryStore(storage);
    expect(again.read().kal).toEqual({ index: 0, count: 1, lastUsed: 5 });
    again.writeIntroSeen(true);
    expect(createMemoryStore(storage).readIntroSeen()).toBe(true);
  });

  it("keeps working when storage throws", () => {
    const broken: KeyValueStore = {
      getItem() {
        throw new Error("blocked");
      },
      setItem() {
        throw new Error("blocked");
      },
      removeItem() {
        throw new Error("blocked");
      },
    };
    const store = createMemoryStore(broken);
    expect(() => store.write(recordChoice({}, "main", 0, 1))).not.toThrow();
    expect(store.read().main?.index).toBe(0);
    expect(() => store.writeIntroSeen(true)).not.toThrow();
    expect(store.readIntroSeen()).toBe(true);
  });

  it("ignores corrupt storage and can forget a word", () => {
    expect(parseMemory("{")).toEqual({});
    expect(parseMemory('{"main":{"index":"no"}}')).toEqual({});
    const map = forgetCore(recordChoice({}, "main", 0, 1), "main");
    expect(map.main).toBeUndefined();
  });
});
