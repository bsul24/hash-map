import HashMap from "./HashMap.js";

describe("HashMap", () => {
  describe("hash()", () => {
    test("returns a number", () => {
      const map = new HashMap();

      expect(typeof map.hash("apple")).toBe("number");
    });

    test("returns the same hash for the same key", () => {
      const map = new HashMap();

      expect(map.hash("apple")).toBe(map.hash("apple"));
    });

    test("returns a valid bucket index", () => {
      const map = new HashMap();

      const index = map.hash("apple");

      expect(index).toBeGreaterThanOrEqual(0);
      expect(index).toBeLessThan(map.capacity);
    });

    test("handles long keys without returning an invalid index", () => {
      const map = new HashMap();

      const longKey = "a".repeat(1000);
      const index = map.hash(longKey);

      expect(index).toBeGreaterThanOrEqual(0);
      expect(index).toBeLessThan(map.capacity);
    });
  });

  describe("set() and get()", () => {
    test("stores and retrieves a key-value pair", () => {
      const map = new HashMap();

      map.set("apple", "red");

      expect(map.get("apple")).toBe("red");
    });

    test("returns null for a missing key", () => {
      const map = new HashMap();

      expect(map.get("banana")).toBe(null);
    });

    test("stores multiple key-value pairs", () => {
      const map = new HashMap();

      map.set("apple", "red");
      map.set("banana", "yellow");
      map.set("carrot", "orange");

      expect(map.get("apple")).toBe("red");
      expect(map.get("banana")).toBe("yellow");
      expect(map.get("carrot")).toBe("orange");
    });

    test("overwrites the value for an existing key", () => {
      const map = new HashMap();

      map.set("apple", "red");
      map.set("apple", "green");

      expect(map.get("apple")).toBe("green");
    });

    test("can store falsy values", () => {
      const map = new HashMap();

      map.set("zero", 0);
      map.set("false", false);
      map.set("empty string", "");
      map.set("null value", null);

      expect(map.get("zero")).toBe(0);
      expect(map.get("false")).toBe(false);
      expect(map.get("empty string")).toBe("");
      expect(map.get("null value")).toBe(null);
    });
  });

  describe("collision handling", () => {
    test("can store and retrieve multiple keys in the same bucket", () => {
      const map = new HashMap();

      const originalHash = map.hash.bind(map);

      map.hash = (key) => {
        if (key === "apple" || key === "banana") {
          return 0;
        }

        return originalHash(key);
      };

      map.set("apple", "red");
      map.set("banana", "yellow");

      expect(map.get("apple")).toBe("red");
      expect(map.get("banana")).toBe("yellow");
    });

    test("updates an existing key inside a collision bucket", () => {
      const map = new HashMap();

      const originalHash = map.hash.bind(map);

      map.hash = (key) => {
        if (key === "apple" || key === "banana") {
          return 0;
        }

        return originalHash(key);
      };

      map.set("apple", "red");
      map.set("banana", "yellow");
      map.set("apple", "green");

      expect(map.get("apple")).toBe("green");
      expect(map.get("banana")).toBe("yellow");
    });
  });

  describe("has()", () => {
    test("returns false for a missing key in an empty map", () => {
      const map = new HashMap();

      expect(map.has("apple")).toBe(false);
    });

    test("returns true for an existing key", () => {
      const map = new HashMap();

      map.set("apple", "red");

      expect(map.has("apple")).toBe(true);
    });

    test("returns false for a key that was never added", () => {
      const map = new HashMap();

      map.set("apple", "red");
      map.set("banana", "yellow");

      expect(map.has("carrot")).toBe(false);
    });

    test("returns true after a key value is overwritten", () => {
      const map = new HashMap();

      map.set("apple", "red");
      map.set("apple", "green");

      expect(map.has("apple")).toBe(true);
    });

    test("returns true for keys with falsy values", () => {
      const map = new HashMap();

      map.set("zero", 0);
      map.set("false", false);
      map.set("empty string", "");
      map.set("null value", null);

      expect(map.has("zero")).toBe(true);
      expect(map.has("false")).toBe(true);
      expect(map.has("empty string")).toBe(true);
      expect(map.has("null value")).toBe(true);
    });

    test("does not confuse missing keys with keys that have null values", () => {
      const map = new HashMap();

      map.set("apple", null);

      expect(map.get("apple")).toBe(null);
      expect(map.get("banana")).toBe(null);

      expect(map.has("apple")).toBe(true);
      expect(map.has("banana")).toBe(false);
    });

    test("works when multiple keys are in the same bucket", () => {
      const map = new HashMap();

      const originalHash = map.hash.bind(map);

      map.hash = (key) => {
        if (key === "apple" || key === "banana") {
          return 0;
        }

        return originalHash(key);
      };

      map.set("apple", "red");
      map.set("banana", "yellow");

      expect(map.has("apple")).toBe(true);
      expect(map.has("banana")).toBe(true);
      expect(map.has("carrot")).toBe(false);
    });
  });

  describe("remove()", () => {
    test("returns false when removing from an empty map", () => {
      const map = new HashMap();

      expect(map.remove("apple")).toBe(false);
    });

    test("returns false when the key does not exist", () => {
      const map = new HashMap();

      map.set("apple", "red");
      map.set("banana", "yellow");

      expect(map.remove("carrot")).toBe(false);

      expect(map.get("apple")).toBe("red");
      expect(map.get("banana")).toBe("yellow");
    });

    test("removes an existing key and returns true", () => {
      const map = new HashMap();

      map.set("apple", "red");

      expect(map.remove("apple")).toBe(true);
      expect(map.get("apple")).toBe(null);
      expect(map.has("apple")).toBe(false);
    });

    test("removing one key does not remove other keys", () => {
      const map = new HashMap();

      map.set("apple", "red");
      map.set("banana", "yellow");
      map.set("carrot", "orange");

      expect(map.remove("banana")).toBe(true);

      expect(map.get("apple")).toBe("red");
      expect(map.get("banana")).toBe(null);
      expect(map.get("carrot")).toBe("orange");

      expect(map.has("apple")).toBe(true);
      expect(map.has("banana")).toBe(false);
      expect(map.has("carrot")).toBe(true);
    });

    test("returns false when removing the same key twice", () => {
      const map = new HashMap();

      map.set("apple", "red");

      expect(map.remove("apple")).toBe(true);
      expect(map.remove("apple")).toBe(false);
    });

    test("can remove a key with a falsy value", () => {
      const map = new HashMap();

      map.set("zero", 0);
      map.set("false", false);
      map.set("empty string", "");
      map.set("null value", null);

      expect(map.remove("zero")).toBe(true);
      expect(map.remove("false")).toBe(true);
      expect(map.remove("empty string")).toBe(true);
      expect(map.remove("null value")).toBe(true);

      expect(map.has("zero")).toBe(false);
      expect(map.has("false")).toBe(false);
      expect(map.has("empty string")).toBe(false);
      expect(map.has("null value")).toBe(false);
    });

    test("removes the correct key from a collision bucket", () => {
      const map = new HashMap();

      const originalHash = map.hash.bind(map);

      map.hash = (key) => {
        if (key === "apple" || key === "banana" || key === "carrot") {
          return 0;
        }

        return originalHash(key);
      };

      map.set("apple", "red");
      map.set("banana", "yellow");
      map.set("carrot", "orange");

      expect(map.remove("banana")).toBe(true);

      expect(map.get("apple")).toBe("red");
      expect(map.get("banana")).toBe(null);
      expect(map.get("carrot")).toBe("orange");

      expect(map.has("apple")).toBe(true);
      expect(map.has("banana")).toBe(false);
      expect(map.has("carrot")).toBe(true);
    });

    test("can remove the first key from a collision bucket", () => {
      const map = new HashMap();

      const originalHash = map.hash.bind(map);

      map.hash = (key) => {
        if (key === "apple" || key === "banana" || key === "carrot") {
          return 0;
        }

        return originalHash(key);
      };

      map.set("apple", "red");
      map.set("banana", "yellow");
      map.set("carrot", "orange");

      expect(map.remove("apple")).toBe(true);

      expect(map.get("apple")).toBe(null);
      expect(map.get("banana")).toBe("yellow");
      expect(map.get("carrot")).toBe("orange");
    });

    test("can remove the last key from a collision bucket", () => {
      const map = new HashMap();

      const originalHash = map.hash.bind(map);

      map.hash = (key) => {
        if (key === "apple" || key === "banana" || key === "carrot") {
          return 0;
        }

        return originalHash(key);
      };

      map.set("apple", "red");
      map.set("banana", "yellow");
      map.set("carrot", "orange");

      expect(map.remove("carrot")).toBe(true);

      expect(map.get("apple")).toBe("red");
      expect(map.get("banana")).toBe("yellow");
      expect(map.get("carrot")).toBe(null);
    });

    test("can remove all keys one by one", () => {
      const map = new HashMap();

      map.set("apple", "red");
      map.set("banana", "yellow");
      map.set("carrot", "orange");

      expect(map.remove("apple")).toBe(true);
      expect(map.remove("banana")).toBe(true);
      expect(map.remove("carrot")).toBe(true);

      expect(map.get("apple")).toBe(null);
      expect(map.get("banana")).toBe(null);
      expect(map.get("carrot")).toBe(null);

      expect(map.has("apple")).toBe(false);
      expect(map.has("banana")).toBe(false);
      expect(map.has("carrot")).toBe(false);
    });
  });
  describe("length()", () => {
    test("returns 0 for an empty map", () => {
      const map = new HashMap();

      expect(map.length()).toBe(0);
    });

    test("returns the number of stored keys", () => {
      const map = new HashMap();

      map.set("apple", "red");
      map.set("banana", "yellow");
      map.set("carrot", "orange");

      expect(map.length()).toBe(3);
    });

    test("does not increase when overwriting an existing key", () => {
      const map = new HashMap();

      map.set("apple", "red");
      map.set("apple", "green");
      map.set("apple", "yellow");

      expect(map.length()).toBe(1);
      expect(map.get("apple")).toBe("yellow");
    });

    test("increases for different keys in the same collision bucket", () => {
      const map = new HashMap();

      const originalHash = map.hash.bind(map);

      map.hash = (key) => {
        if (key === "apple" || key === "banana" || key === "carrot") {
          return 0;
        }

        return originalHash(key);
      };

      map.set("apple", "red");
      map.set("banana", "yellow");
      map.set("carrot", "orange");

      expect(map.length()).toBe(3);
    });

    test("decreases after removing a key", () => {
      const map = new HashMap();

      map.set("apple", "red");
      map.set("banana", "yellow");
      map.set("carrot", "orange");

      map.remove("banana");

      expect(map.length()).toBe(2);
    });

    test("does not decrease when removing a missing key", () => {
      const map = new HashMap();

      map.set("apple", "red");
      map.set("banana", "yellow");

      map.remove("carrot");

      expect(map.length()).toBe(2);
    });

    test("returns 0 after all keys are removed", () => {
      const map = new HashMap();

      map.set("apple", "red");
      map.set("banana", "yellow");

      map.remove("apple");
      map.remove("banana");

      expect(map.length()).toBe(0);
    });
  });

  describe("clear()", () => {
    test("does not throw when clearing an empty map", () => {
      const map = new HashMap();

      expect(() => map.clear()).not.toThrow();
      expect(map.length()).toBe(0);
    });

    test("removes all entries from the map", () => {
      const map = new HashMap();

      map.set("apple", "red");
      map.set("banana", "yellow");
      map.set("carrot", "orange");

      map.clear();

      expect(map.length()).toBe(0);
      expect(map.get("apple")).toBe(null);
      expect(map.get("banana")).toBe(null);
      expect(map.get("carrot")).toBe(null);

      expect(map.has("apple")).toBe(false);
      expect(map.has("banana")).toBe(false);
      expect(map.has("carrot")).toBe(false);
    });

    test("allows new entries to be added after clearing", () => {
      const map = new HashMap();

      map.set("apple", "red");
      map.set("banana", "yellow");

      map.clear();

      map.set("carrot", "orange");
      map.set("dog", "brown");

      expect(map.length()).toBe(2);
      expect(map.get("apple")).toBe(null);
      expect(map.get("banana")).toBe(null);
      expect(map.get("carrot")).toBe("orange");
      expect(map.get("dog")).toBe("brown");
    });

    test("clears collision buckets correctly", () => {
      const map = new HashMap();

      const originalHash = map.hash.bind(map);

      map.hash = (key) => {
        if (key === "apple" || key === "banana" || key === "carrot") {
          return 0;
        }

        return originalHash(key);
      };

      map.set("apple", "red");
      map.set("banana", "yellow");
      map.set("carrot", "orange");

      map.clear();

      expect(map.length()).toBe(0);
      expect(map.get("apple")).toBe(null);
      expect(map.get("banana")).toBe(null);
      expect(map.get("carrot")).toBe(null);
    });

    test("keeps the map usable after clearing and then overwriting new keys", () => {
      const map = new HashMap();

      map.set("apple", "red");
      map.set("banana", "yellow");

      map.clear();

      map.set("apple", "green");
      map.set("apple", "gold");

      expect(map.length()).toBe(1);
      expect(map.get("apple")).toBe("gold");
      expect(map.has("apple")).toBe(true);
    });
  });

  describe("keys()", () => {
    test("returns an empty array for an empty map", () => {
      const map = new HashMap();

      expect(map.keys()).toEqual([]);
    });

    test("returns an array containing all keys", () => {
      const map = new HashMap();

      map.set("apple", "red");
      map.set("banana", "yellow");
      map.set("carrot", "orange");

      expect(map.keys()).toEqual(
        expect.arrayContaining(["apple", "banana", "carrot"]),
      );
      expect(map.keys()).toHaveLength(3);
    });

    test("does not include duplicate keys when a value is overwritten", () => {
      const map = new HashMap();

      map.set("apple", "red");
      map.set("apple", "green");

      expect(map.keys()).toEqual(["apple"]);
      expect(map.keys()).toHaveLength(1);
    });

    test("includes different keys from the same collision bucket", () => {
      const map = new HashMap();

      const originalHash = map.hash.bind(map);

      map.hash = (key) => {
        if (key === "apple" || key === "banana" || key === "carrot") {
          return 0;
        }

        return originalHash(key);
      };

      map.set("apple", "red");
      map.set("banana", "yellow");
      map.set("carrot", "orange");

      expect(map.keys()).toEqual(
        expect.arrayContaining(["apple", "banana", "carrot"]),
      );
      expect(map.keys()).toHaveLength(3);
    });

    test("does not include removed keys", () => {
      const map = new HashMap();

      map.set("apple", "red");
      map.set("banana", "yellow");
      map.set("carrot", "orange");

      map.remove("banana");

      expect(map.keys()).toEqual(expect.arrayContaining(["apple", "carrot"]));
      expect(map.keys()).not.toContain("banana");
      expect(map.keys()).toHaveLength(2);
    });

    test("returns an empty array after clear()", () => {
      const map = new HashMap();

      map.set("apple", "red");
      map.set("banana", "yellow");

      map.clear();

      expect(map.keys()).toEqual([]);
    });

    test("works after clearing and adding new keys", () => {
      const map = new HashMap();

      map.set("apple", "red");
      map.set("banana", "yellow");

      map.clear();

      map.set("carrot", "orange");
      map.set("dog", "brown");

      expect(map.keys()).toEqual(expect.arrayContaining(["carrot", "dog"]));
      expect(map.keys()).not.toContain("apple");
      expect(map.keys()).not.toContain("banana");
      expect(map.keys()).toHaveLength(2);
    });

    test("keys do not need to be returned in insertion order", () => {
      const map = new HashMap();

      map.set("apple", "red");
      map.set("banana", "yellow");
      map.set("carrot", "orange");
      map.set("dog", "brown");

      const keys = map.keys();

      expect(keys).toEqual(
        expect.arrayContaining(["apple", "banana", "carrot", "dog"]),
      );
      expect(keys).toHaveLength(4);
    });
  });

  describe("values()", () => {
    test("returns an empty array for an empty map", () => {
      const map = new HashMap();

      expect(map.values()).toEqual([]);
    });

    test("returns an array containing all values", () => {
      const map = new HashMap();

      map.set("apple", "red");
      map.set("banana", "yellow");
      map.set("carrot", "orange");

      expect(map.values()).toEqual(
        expect.arrayContaining(["red", "yellow", "orange"]),
      );
      expect(map.values()).toHaveLength(3);
    });

    test("returns updated values after overwriting an existing key", () => {
      const map = new HashMap();

      map.set("apple", "red");
      map.set("apple", "green");

      expect(map.values()).toEqual(["green"]);
      expect(map.values()).not.toContain("red");
      expect(map.values()).toHaveLength(1);
    });

    test("includes values from different keys in the same collision bucket", () => {
      const map = new HashMap();

      const originalHash = map.hash.bind(map);

      map.hash = (key) => {
        if (key === "apple" || key === "banana" || key === "carrot") {
          return 0;
        }

        return originalHash(key);
      };

      map.set("apple", "red");
      map.set("banana", "yellow");
      map.set("carrot", "orange");

      expect(map.values()).toEqual(
        expect.arrayContaining(["red", "yellow", "orange"]),
      );
      expect(map.values()).toHaveLength(3);
    });

    test("does not include values from removed keys", () => {
      const map = new HashMap();

      map.set("apple", "red");
      map.set("banana", "yellow");
      map.set("carrot", "orange");

      map.remove("banana");

      expect(map.values()).toEqual(expect.arrayContaining(["red", "orange"]));
      expect(map.values()).not.toContain("yellow");
      expect(map.values()).toHaveLength(2);
    });

    test("returns an empty array after clear()", () => {
      const map = new HashMap();

      map.set("apple", "red");
      map.set("banana", "yellow");

      map.clear();

      expect(map.values()).toEqual([]);
    });

    test("works with falsy values", () => {
      const map = new HashMap();

      map.set("zero", 0);
      map.set("false", false);
      map.set("empty string", "");
      map.set("null value", null);

      const values = map.values();

      expect(values).toEqual(expect.arrayContaining([0, false, "", null]));
      expect(values).toHaveLength(4);
    });

    test("values do not need to be returned in insertion order", () => {
      const map = new HashMap();

      map.set("apple", "red");
      map.set("banana", "yellow");
      map.set("carrot", "orange");
      map.set("dog", "brown");

      expect(map.values()).toEqual(
        expect.arrayContaining(["red", "yellow", "orange", "brown"]),
      );
      expect(map.values()).toHaveLength(4);
    });
  });

  describe("entries()", () => {
    test("returns an empty array for an empty map", () => {
      const map = new HashMap();

      expect(map.entries()).toEqual([]);
    });

    test("returns an array containing all key-value pairs", () => {
      const map = new HashMap();

      map.set("apple", "red");
      map.set("banana", "yellow");
      map.set("carrot", "orange");

      expect(map.entries()).toEqual(
        expect.arrayContaining([
          ["apple", "red"],
          ["banana", "yellow"],
          ["carrot", "orange"],
        ]),
      );
      expect(map.entries()).toHaveLength(3);
    });

    test("returns updated entry after overwriting an existing key", () => {
      const map = new HashMap();

      map.set("apple", "red");
      map.set("apple", "green");

      expect(map.entries()).toEqual([["apple", "green"]]);
      expect(map.entries()).not.toEqual(
        expect.arrayContaining([["apple", "red"]]),
      );
      expect(map.entries()).toHaveLength(1);
    });

    test("includes entries from different keys in the same collision bucket", () => {
      const map = new HashMap();

      const originalHash = map.hash.bind(map);

      map.hash = (key) => {
        if (key === "apple" || key === "banana" || key === "carrot") {
          return 0;
        }

        return originalHash(key);
      };

      map.set("apple", "red");
      map.set("banana", "yellow");
      map.set("carrot", "orange");

      expect(map.entries()).toEqual(
        expect.arrayContaining([
          ["apple", "red"],
          ["banana", "yellow"],
          ["carrot", "orange"],
        ]),
      );
      expect(map.entries()).toHaveLength(3);
    });

    test("does not include removed entries", () => {
      const map = new HashMap();

      map.set("apple", "red");
      map.set("banana", "yellow");
      map.set("carrot", "orange");

      map.remove("banana");

      expect(map.entries()).toEqual(
        expect.arrayContaining([
          ["apple", "red"],
          ["carrot", "orange"],
        ]),
      );
      expect(map.entries()).not.toEqual(
        expect.arrayContaining([["banana", "yellow"]]),
      );
      expect(map.entries()).toHaveLength(2);
    });

    test("returns an empty array after clear()", () => {
      const map = new HashMap();

      map.set("apple", "red");
      map.set("banana", "yellow");

      map.clear();

      expect(map.entries()).toEqual([]);
    });

    test("works with falsy values", () => {
      const map = new HashMap();

      map.set("zero", 0);
      map.set("false", false);
      map.set("empty string", "");
      map.set("null value", null);

      expect(map.entries()).toEqual(
        expect.arrayContaining([
          ["zero", 0],
          ["false", false],
          ["empty string", ""],
          ["null value", null],
        ]),
      );
      expect(map.entries()).toHaveLength(4);
    });

    test("entries do not need to be returned in insertion order", () => {
      const map = new HashMap();

      map.set("apple", "red");
      map.set("banana", "yellow");
      map.set("carrot", "orange");
      map.set("dog", "brown");

      expect(map.entries()).toEqual(
        expect.arrayContaining([
          ["apple", "red"],
          ["banana", "yellow"],
          ["carrot", "orange"],
          ["dog", "brown"],
        ]),
      );
      expect(map.entries()).toHaveLength(4);
    });
  });
  describe("resizing / growth behavior", () => {
    const odinEntries = [
      ["apple", "red"],
      ["banana", "yellow"],
      ["carrot", "orange"],
      ["dog", "brown"],
      ["elephant", "gray"],
      ["frog", "green"],
      ["grape", "purple"],
      ["hat", "black"],
      ["ice cream", "white"],
      ["jacket", "blue"],
      ["kite", "pink"],
      ["lion", "golden"],
    ];

    test("starts with expected default capacity and load factor", () => {
      const map = new HashMap();

      expect(map.capacity).toBe(16);
      expect(map.loadFactor).toBe(0.75);
      expect(map.length()).toBe(0);
    });

    test("does not resize before exceeding the load factor", () => {
      const map = new HashMap();

      for (const [key, value] of odinEntries) {
        map.set(key, value);
      }

      expect(map.length()).toBe(12);
      expect(map.capacity).toBe(16);
    });

    test("overwriting existing keys at full load does not resize or increase length", () => {
      const map = new HashMap();

      for (const [key, value] of odinEntries) {
        map.set(key, value);
      }

      map.set("apple", "green");
      map.set("banana", "gold");
      map.set("lion", "orange");

      expect(map.length()).toBe(12);
      expect(map.capacity).toBe(16);

      expect(map.get("apple")).toBe("green");
      expect(map.get("banana")).toBe("gold");
      expect(map.get("lion")).toBe("orange");
    });

    test("adding one more key after full load resizes the map", () => {
      const map = new HashMap();

      for (const [key, value] of odinEntries) {
        map.set(key, value);
      }

      map.set("moon", "silver");

      expect(map.length()).toBe(13);
      expect(map.capacity).toBe(32);
    });

    test("all entries are still retrievable after resizing", () => {
      const map = new HashMap();

      for (const [key, value] of odinEntries) {
        map.set(key, value);
      }

      map.set("moon", "silver");

      for (const [key, value] of odinEntries) {
        expect(map.get(key)).toBe(value);
      }

      expect(map.get("moon")).toBe("silver");
    });

    test("has() still works after resizing", () => {
      const map = new HashMap();

      for (const [key, value] of odinEntries) {
        map.set(key, value);
      }

      map.set("moon", "silver");

      expect(map.has("apple")).toBe(true);
      expect(map.has("moon")).toBe(true);
      expect(map.has("missing")).toBe(false);
    });

    test("overwriting after resize does not increase length or resize again", () => {
      const map = new HashMap();

      for (const [key, value] of odinEntries) {
        map.set(key, value);
      }

      map.set("moon", "silver");

      const capacityAfterResize = map.capacity;

      map.set("moon", "white");
      map.set("apple", "green");

      expect(map.length()).toBe(13);
      expect(map.capacity).toBe(capacityAfterResize);
      expect(map.get("moon")).toBe("white");
      expect(map.get("apple")).toBe("green");
    });

    test("remove() still works after resizing", () => {
      const map = new HashMap();

      for (const [key, value] of odinEntries) {
        map.set(key, value);
      }

      map.set("moon", "silver");

      expect(map.remove("moon")).toBe(true);
      expect(map.get("moon")).toBe(null);
      expect(map.has("moon")).toBe(false);
      expect(map.length()).toBe(12);

      expect(map.get("apple")).toBe("red");
      expect(map.get("lion")).toBe("golden");
    });

    test("keys(), values(), and entries() still work after resizing", () => {
      const map = new HashMap();

      for (const [key, value] of odinEntries) {
        map.set(key, value);
      }

      map.set("moon", "silver");

      expect(map.keys()).toEqual(
        expect.arrayContaining([...odinEntries.map(([key]) => key), "moon"]),
      );

      expect(map.values()).toEqual(
        expect.arrayContaining([
          ...odinEntries.map(([, value]) => value),
          "silver",
        ]),
      );

      expect(map.entries()).toEqual(
        expect.arrayContaining([...odinEntries, ["moon", "silver"]]),
      );

      expect(map.keys()).toHaveLength(13);
      expect(map.values()).toHaveLength(13);
      expect(map.entries()).toHaveLength(13);
    });

    test("clear() after resizing removes entries but keeps the map usable", () => {
      const map = new HashMap();

      for (const [key, value] of odinEntries) {
        map.set(key, value);
      }

      map.set("moon", "silver");

      map.clear();

      expect(map.length()).toBe(0);
      expect(map.keys()).toEqual([]);
      expect(map.values()).toEqual([]);
      expect(map.entries()).toEqual([]);
      expect(map.get("apple")).toBe(null);
      expect(map.get("moon")).toBe(null);

      map.set("new key", "new value");

      expect(map.length()).toBe(1);
      expect(map.get("new key")).toBe("new value");
    });
  });

  describe("string key edge cases", () => {
    test("supports an empty string as a key", () => {
      const map = new HashMap();

      map.set("", "empty key");

      expect(map.get("")).toBe("empty key");
      expect(map.has("")).toBe(true);
      expect(map.keys()).toContain("");
      expect(map.entries()).toEqual(
        expect.arrayContaining([["", "empty key"]]),
      );
    });

    test("supports keys with spaces and punctuation", () => {
      const map = new HashMap();

      map.set("ice cream", "white");
      map.set("hello-world!", "punctuation");
      map.set("first_name", "underscore");

      expect(map.get("ice cream")).toBe("white");
      expect(map.get("hello-world!")).toBe("punctuation");
      expect(map.get("first_name")).toBe("underscore");
    });

    test("treats similar strings as different keys", () => {
      const map = new HashMap();

      map.set("apple", "lowercase");
      map.set("Apple", "capitalized");
      map.set(" apple ", "spaced");

      expect(map.length()).toBe(3);
      expect(map.get("apple")).toBe("lowercase");
      expect(map.get("Apple")).toBe("capitalized");
      expect(map.get(" apple ")).toBe("spaced");
    });

    test("handles very long string keys", () => {
      const map = new HashMap();

      const longKey = "a".repeat(5000);

      map.set(longKey, "long value");

      expect(map.get(longKey)).toBe("long value");
      expect(map.has(longKey)).toBe(true);
    });
  });

  describe("larger map behavior", () => {
    test("stores and retrieves many entries across multiple resizes", () => {
      const map = new HashMap();

      for (let i = 0; i < 100; i++) {
        map.set(`key-${i}`, `value-${i}`);
      }

      expect(map.length()).toBe(100);
      expect(map.capacity).toBeGreaterThanOrEqual(128);

      for (let i = 0; i < 100; i++) {
        expect(map.get(`key-${i}`)).toBe(`value-${i}`);
        expect(map.has(`key-${i}`)).toBe(true);
      }
    });

    test("overwrites many existing entries without increasing length", () => {
      const map = new HashMap();

      for (let i = 0; i < 50; i++) {
        map.set(`key-${i}`, `value-${i}`);
      }

      const lengthBefore = map.length();

      for (let i = 0; i < 50; i++) {
        map.set(`key-${i}`, `updated-${i}`);
      }

      expect(map.length()).toBe(lengthBefore);

      for (let i = 0; i < 50; i++) {
        expect(map.get(`key-${i}`)).toBe(`updated-${i}`);
      }
    });

    test("removes many entries while preserving the rest", () => {
      const map = new HashMap();

      for (let i = 0; i < 30; i++) {
        map.set(`key-${i}`, `value-${i}`);
      }

      for (let i = 0; i < 30; i += 2) {
        expect(map.remove(`key-${i}`)).toBe(true);
      }

      expect(map.length()).toBe(15);

      for (let i = 0; i < 30; i++) {
        if (i % 2 === 0) {
          expect(map.get(`key-${i}`)).toBe(null);
          expect(map.has(`key-${i}`)).toBe(false);
        } else {
          expect(map.get(`key-${i}`)).toBe(`value-${i}`);
          expect(map.has(`key-${i}`)).toBe(true);
        }
      }
    });
  });
});
