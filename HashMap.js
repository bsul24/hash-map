export default class HashMap {
  constructor() {
    this.loadFactor = 0.75;
    this.capacity = 16;
    this.size = 0;
    this.hashMap = Array.from({ length: this.capacity }, () => []);
  }

  hash(key) {
    if (typeof key !== "string") {
      throw new TypeError("Key must be a string");
    }
    let hashCode = 0;

    const primeNumber = 31;
    for (let i = 0; i < key.length; i++) {
      hashCode = primeNumber * hashCode + key.charCodeAt(i);
      hashCode = hashCode % this.capacity;
    }
    return hashCode;
  }

  set(key, value) {
    const index = this.hash(key);
    const bucket = this.hashMap[index];
    for (let i = 0; i < bucket.length; i++) {
      if (bucket[i].key === key) {
        bucket[i].value = value;
        return;
      }
    }
    bucket.push({ key, value });
    this.size++;
    if (this.size / this.capacity > this.loadFactor) {
      this.resize();
    }
  }

  resize() {
    const entries = this.entries();

    this.capacity *= 2;
    this.size = 0;
    this.hashMap = Array.from({ length: this.capacity }, () => []);

    entries.forEach((entry) => this.set(entry[0], entry[1]));
  }

  get(key) {
    const index = this.hash(key);
    const bucket = this.hashMap[index];
    for (let i = 0; i < bucket.length; i++) {
      if (bucket[i].key === key) {
        return bucket[i].value;
      }
    }
    return null;
  }

  has(key) {
    const index = this.hash(key);
    const bucket = this.hashMap[index];
    for (let i = 0; i < bucket.length; i++) {
      if (bucket[i].key === key) {
        return true;
      }
    }
    return false;
  }

  remove(key) {
    const index = this.hash(key);
    const bucket = this.hashMap[index];
    for (let i = 0; i < bucket.length; i++) {
      if (bucket[i].key === key) {
        bucket.splice(i, 1);
        this.size--;
        return true;
      }
    }
    return false;
  }

  length() {
    return this.size;
  }

  clear() {
    this.hashMap = Array.from({ length: this.capacity }, () => []);
    this.size = 0;
  }

  keys() {
    return this.hashMap.reduce((prev, cur) => {
      cur.forEach((entry) => prev.push(entry.key));
      return prev;
    }, []);
  }

  values() {
    return this.hashMap.reduce((prev, cur) => {
      cur.forEach((entry) => prev.push(entry.value));
      return prev;
    }, []);
  }

  entries() {
    return this.hashMap.reduce((prev, cur) => {
      cur.forEach((entry) => prev.push([entry.key, entry.value]));
      return prev;
    }, []);
  }
}
