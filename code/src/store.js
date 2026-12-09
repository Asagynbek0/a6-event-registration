// Storage adapters. Both expose list() and add(reg); add() throws on failure.
const KEY = "seo.registrations.v1";

export class MemoryStore {
  constructor(items = []) { this.items = [...items]; }
  list() { return [...this.items]; }
  add(reg) { this.items.push(reg); }
}

export class LocalStore {
  constructor(storage = window.localStorage) { this.storage = storage; }
  list() {
    try { return JSON.parse(this.storage.getItem(KEY) || "[]"); }
    catch { return []; }
  }
  add(reg) {
    const items = this.list();
    items.push(reg);
    this.storage.setItem(KEY, JSON.stringify(items)); // throws QuotaExceededError / SecurityError
  }
}
