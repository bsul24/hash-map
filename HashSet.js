export default class HashSet {
  constructor() {
    this.loadFactor = 0.75;
    this.capacity = 16;
    this.size = 0;
    this.hashMap = Array.from({ length: this.capacity }, () => new Set());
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

  set(key) {
    const index = this.hash(key);
    const bucket = this.hashMap[index];
    if (bucket.has(key)) {
      return;
    }
    bucket.add(key);
    this.size++;
    if (this.size / this.capacity > this.loadFactor) {
      this.resize();
    }
  }

  resize() {
    const entries = this.keys();

    this.capacity *= 2;
    this.size = 0;
    this.hashMap = Array.from({ length: this.capacity }, () => new Set());

    entries.forEach((entry) => this.set(entry));
  }

  has(key) {
    const index = this.hash(key);
    const bucket = this.hashMap[index];
    return bucket.has(key);
  }

  remove(key) {
    const index = this.hash(key);
    const bucket = this.hashMap[index];
    if (bucket.delete(key)) {
      this.size--;
      return true;
    }
    return false;
  }

  length() {
    return this.size;
  }

  clear() {
    this.hashMap = Array.from({ length: this.capacity }, () => new Set());
    this.size = 0;
  }

  keys() {
    return this.hashMap.reduce((prev, cur) => {
      cur.forEach((entry) => prev.push(entry));
      return prev;
    }, []);
  }
}
