import HashSet from "./HashSet.js";

describe("HashSet", () => {
  describe("hash()", () => {
    test("returns a number", () => {
      const set = new HashSet();

      expect(typeof set.hash("apple")).toBe("number");
    });

    test("returns the same hash for the same key", () => {
      const set = new HashSet();

      expect(set.hash("apple")).toBe(set.hash("apple"));
    });

    test("returns a valid bucket index", () => {
      const set = new HashSet();

      const index = set.hash("apple");

      expect(index).toBeGreaterThanOrEqual(0);
      expect(index).toBeLessThan(set.capacity);
    });

    test("handles long keys without returning an invalid index", () => {
      const set = new HashSet();

      const longKey = "a".repeat(5000);
      const index = set.hash(longKey);

      expect(index).toBeGreaterThanOrEqual(0);
      expect(index).toBeLessThan(set.capacity);
    });

    test("throws TypeError for non-string keys", () => {
      const set = new HashSet();

      expect(() => set.hash(123)).toThrow(TypeError);
      expect(() => set.hash(null)).toThrow(TypeError);
      expect(() => set.hash({})).toThrow(TypeError);
    });
  });

  describe("set() and has()", () => {
    test("starts empty", () => {
      const set = new HashSet();

      expect(set.length()).toBe(0);
      expect(set.keys()).toEqual([]);
    });

    test("adds a key", () => {
      const set = new HashSet();

      set.set("apple");

      expect(set.has("apple")).toBe(true);
      expect(set.length()).toBe(1);
      expect(set.keys()).toEqual(["apple"]);
    });

    test("returns false for a missing key", () => {
      const set = new HashSet();

      set.set("apple");

      expect(set.has("banana")).toBe(false);
    });

    test("does not add duplicate keys", () => {
      const set = new HashSet();

      set.set("apple");
      set.set("apple");
      set.set("apple");

      expect(set.has("apple")).toBe(true);
      expect(set.length()).toBe(1);
      expect(set.keys()).toEqual(["apple"]);
    });

    test("adds multiple different keys", () => {
      const set = new HashSet();

      set.set("apple");
      set.set("banana");
      set.set("carrot");

      expect(set.has("apple")).toBe(true);
      expect(set.has("banana")).toBe(true);
      expect(set.has("carrot")).toBe(true);
      expect(set.length()).toBe(3);
      expect(set.keys()).toEqual(
        expect.arrayContaining(["apple", "banana", "carrot"]),
      );
    });

    test("supports an empty string as a key", () => {
      const set = new HashSet();

      set.set("");

      expect(set.has("")).toBe(true);
      expect(set.length()).toBe(1);
      expect(set.keys()).toContain("");
    });

    test("supports keys with spaces and punctuation", () => {
      const set = new HashSet();

      set.set("ice cream");
      set.set("hello-world!");
      set.set("first_name");

      expect(set.has("ice cream")).toBe(true);
      expect(set.has("hello-world!")).toBe(true);
      expect(set.has("first_name")).toBe(true);
      expect(set.length()).toBe(3);
    });

    test("treats similar strings as different keys", () => {
      const set = new HashSet();

      set.set("apple");
      set.set("Apple");
      set.set(" apple ");

      expect(set.length()).toBe(3);
      expect(set.has("apple")).toBe(true);
      expect(set.has("Apple")).toBe(true);
      expect(set.has(" apple ")).toBe(true);
    });
  });

  describe("collision handling", () => {
    test("can store and find multiple keys in the same bucket", () => {
      const set = new HashSet();

      const originalHash = set.hash.bind(set);

      set.hash = (key) => {
        if (key === "apple" || key === "banana" || key === "carrot") {
          return 0;
        }

        return originalHash(key);
      };

      set.set("apple");
      set.set("banana");
      set.set("carrot");

      expect(set.has("apple")).toBe(true);
      expect(set.has("banana")).toBe(true);
      expect(set.has("carrot")).toBe(true);
      expect(set.length()).toBe(3);
      expect(set.keys()).toEqual(
        expect.arrayContaining(["apple", "banana", "carrot"]),
      );
    });

    test("does not add duplicates inside a collision bucket", () => {
      const set = new HashSet();

      set.hash = () => 0;

      set.set("apple");
      set.set("banana");
      set.set("apple");

      expect(set.length()).toBe(2);
      expect(set.keys()).toEqual(expect.arrayContaining(["apple", "banana"]));
    });
  });

  describe("remove()", () => {
    test("returns false when removing from an empty set", () => {
      const set = new HashSet();

      expect(set.remove("apple")).toBe(false);
      expect(set.length()).toBe(0);
    });

    test("returns false when the key does not exist", () => {
      const set = new HashSet();

      set.set("apple");
      set.set("banana");

      expect(set.remove("carrot")).toBe(false);
      expect(set.length()).toBe(2);
      expect(set.has("apple")).toBe(true);
      expect(set.has("banana")).toBe(true);
    });

    test("removes an existing key and returns true", () => {
      const set = new HashSet();

      set.set("apple");

      expect(set.remove("apple")).toBe(true);
      expect(set.has("apple")).toBe(false);
      expect(set.length()).toBe(0);
      expect(set.keys()).toEqual([]);
    });

    test("removing one key does not remove other keys", () => {
      const set = new HashSet();

      set.set("apple");
      set.set("banana");
      set.set("carrot");

      expect(set.remove("banana")).toBe(true);

      expect(set.has("apple")).toBe(true);
      expect(set.has("banana")).toBe(false);
      expect(set.has("carrot")).toBe(true);
      expect(set.length()).toBe(2);
      expect(set.keys()).toEqual(expect.arrayContaining(["apple", "carrot"]));
      expect(set.keys()).not.toContain("banana");
    });

    test("returns false when removing the same key twice", () => {
      const set = new HashSet();

      set.set("apple");

      expect(set.remove("apple")).toBe(true);
      expect(set.remove("apple")).toBe(false);
      expect(set.length()).toBe(0);
    });

    test("removes the correct key from a collision bucket", () => {
      const set = new HashSet();

      set.hash = () => 0;

      set.set("apple");
      set.set("banana");
      set.set("carrot");

      expect(set.remove("banana")).toBe(true);

      expect(set.has("apple")).toBe(true);
      expect(set.has("banana")).toBe(false);
      expect(set.has("carrot")).toBe(true);
      expect(set.length()).toBe(2);
    });
  });

  describe("clear()", () => {
    test("does not throw when clearing an empty set", () => {
      const set = new HashSet();

      expect(() => set.clear()).not.toThrow();
      expect(set.length()).toBe(0);
      expect(set.keys()).toEqual([]);
    });

    test("removes all keys", () => {
      const set = new HashSet();

      set.set("apple");
      set.set("banana");
      set.set("carrot");

      set.clear();

      expect(set.length()).toBe(0);
      expect(set.has("apple")).toBe(false);
      expect(set.has("banana")).toBe(false);
      expect(set.has("carrot")).toBe(false);
      expect(set.keys()).toEqual([]);
    });

    test("allows new keys to be added after clearing", () => {
      const set = new HashSet();

      set.set("apple");
      set.set("banana");

      set.clear();

      set.set("carrot");
      set.set("dog");

      expect(set.length()).toBe(2);
      expect(set.has("apple")).toBe(false);
      expect(set.has("banana")).toBe(false);
      expect(set.has("carrot")).toBe(true);
      expect(set.has("dog")).toBe(true);
      expect(set.keys()).toEqual(expect.arrayContaining(["carrot", "dog"]));
    });
  });

  describe("keys()", () => {
    test("returns an empty array for an empty set", () => {
      const set = new HashSet();

      expect(set.keys()).toEqual([]);
    });

    test("returns all keys without assuming insertion order", () => {
      const set = new HashSet();

      set.set("apple");
      set.set("banana");
      set.set("carrot");
      set.set("dog");

      expect(set.keys()).toEqual(
        expect.arrayContaining(["apple", "banana", "carrot", "dog"]),
      );
      expect(set.keys()).toHaveLength(4);
    });

    test("does not include removed keys", () => {
      const set = new HashSet();

      set.set("apple");
      set.set("banana");
      set.set("carrot");

      set.remove("banana");

      expect(set.keys()).toEqual(expect.arrayContaining(["apple", "carrot"]));
      expect(set.keys()).not.toContain("banana");
      expect(set.keys()).toHaveLength(2);
    });

    test("returns an empty array after clear()", () => {
      const set = new HashSet();

      set.set("apple");
      set.set("banana");

      set.clear();

      expect(set.keys()).toEqual([]);
    });
  });

  describe("resizing / growth behavior", () => {
    const odinKeys = [
      "apple",
      "banana",
      "carrot",
      "dog",
      "elephant",
      "frog",
      "grape",
      "hat",
      "ice cream",
      "jacket",
      "kite",
      "lion",
    ];

    test("starts with expected default capacity and load factor", () => {
      const set = new HashSet();

      expect(set.capacity).toBe(16);
      expect(set.loadFactor).toBe(0.75);
      expect(set.length()).toBe(0);
    });

    test("does not resize before exceeding the load factor", () => {
      const set = new HashSet();

      for (const key of odinKeys) {
        set.set(key);
      }

      expect(set.length()).toBe(12);
      expect(set.capacity).toBe(16);
    });

    test("adding duplicate keys at full load does not resize or increase length", () => {
      const set = new HashSet();

      for (const key of odinKeys) {
        set.set(key);
      }

      set.set("apple");
      set.set("banana");
      set.set("lion");

      expect(set.length()).toBe(12);
      expect(set.capacity).toBe(16);
    });

    test("adding one more unique key after full load resizes the set", () => {
      const set = new HashSet();

      for (const key of odinKeys) {
        set.set(key);
      }

      set.set("moon");

      expect(set.length()).toBe(13);
      expect(set.capacity).toBe(32);
    });

    test("all keys are still present after resizing", () => {
      const set = new HashSet();

      for (const key of odinKeys) {
        set.set(key);
      }

      set.set("moon");

      for (const key of odinKeys) {
        expect(set.has(key)).toBe(true);
      }

      expect(set.has("moon")).toBe(true);
    });

    test("remove() still works after resizing", () => {
      const set = new HashSet();

      for (const key of odinKeys) {
        set.set(key);
      }

      set.set("moon");

      expect(set.remove("moon")).toBe(true);
      expect(set.has("moon")).toBe(false);
      expect(set.length()).toBe(12);

      expect(set.has("apple")).toBe(true);
      expect(set.has("lion")).toBe(true);
    });

    test("clear() after resizing removes keys but keeps the set usable", () => {
      const set = new HashSet();

      for (const key of odinKeys) {
        set.set(key);
      }

      set.set("moon");

      set.clear();

      expect(set.length()).toBe(0);
      expect(set.keys()).toEqual([]);
      expect(set.has("apple")).toBe(false);
      expect(set.has("moon")).toBe(false);

      set.set("new key");

      expect(set.length()).toBe(1);
      expect(set.has("new key")).toBe(true);
    });
  });

  describe("larger set behavior", () => {
    test("stores and finds many keys across multiple resizes", () => {
      const set = new HashSet();

      for (let i = 0; i < 100; i++) {
        set.set(`key-${i}`);
      }

      expect(set.length()).toBe(100);
      expect(set.capacity).toBeGreaterThanOrEqual(128);

      for (let i = 0; i < 100; i++) {
        expect(set.has(`key-${i}`)).toBe(true);
      }
    });

    test("adding many duplicate keys does not increase length", () => {
      const set = new HashSet();

      for (let i = 0; i < 50; i++) {
        set.set(`key-${i}`);
      }

      const lengthBefore = set.length();

      for (let i = 0; i < 50; i++) {
        set.set(`key-${i}`);
      }

      expect(set.length()).toBe(lengthBefore);
    });

    test("removes many keys while preserving the rest", () => {
      const set = new HashSet();

      for (let i = 0; i < 30; i++) {
        set.set(`key-${i}`);
      }

      for (let i = 0; i < 30; i += 2) {
        expect(set.remove(`key-${i}`)).toBe(true);
      }

      expect(set.length()).toBe(15);

      for (let i = 0; i < 30; i++) {
        if (i % 2 === 0) {
          expect(set.has(`key-${i}`)).toBe(false);
        } else {
          expect(set.has(`key-${i}`)).toBe(true);
        }
      }
    });
  });
});
