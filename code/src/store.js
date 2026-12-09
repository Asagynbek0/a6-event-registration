// Storage adapters. Both expose list(), add(reg), clear(); add() throws on failure.
import { normalizeEmail } from "./validation.js";

export const STORAGE_KEY = "seo.registrations.v1";

/** Keep only well-formed rows; normalize e-mails read from storage (review F-01, F-05). */
export function sanitizeRows(value) {
  if (!Array.isArray(value)) return null;
  return value
    .filter((r) => r && typeof r === "object" && typeof r.eventId === "string" && typeof r.email === "string")
    .map((r) => ({ ...r, email: normalizeEmail(r.email) }));
}

export class MemoryStore {
  constructor(items = []) { this.items = [...items]; }
  list() { return [...this.items]; }
  add(reg) { this.items.push(reg); }
  clear() { this.items = []; }
}

export class LocalStore {
  /** storage is resolved lazily so blocked localStorage cannot crash module loading (review F-03). */
  constructor(getStorage = () => window.localStorage) { this.getStorage = getStorage; }

  #storage() { return this.getStorage(); } // may throw SecurityError

  /** Returns rows, or throws if the stored data is corrupt (review F-02: never treat corrupt as empty). */
  #read() {
    const raw = this.#storage().getItem(STORAGE_KEY);
    if (raw === null) return [];
    let parsed;
    try { parsed = JSON.parse(raw); } catch { throw new Error("CORRUPT_STORAGE"); }
    const rows = sanitizeRows(parsed);
    if (rows === null) throw new Error("CORRUPT_STORAGE");
    return rows;
  }

  list() {
    try { return this.#read(); } catch { return []; } // display stays usable
  }

  add(reg) {
    const items = this.#read(); // throws on corrupt/blocked storage -> caller reports SAVE_FAILED, nothing overwritten
    items.push(reg);
    this.#storage().setItem(STORAGE_KEY, JSON.stringify(items)); // throws QuotaExceededError / SecurityError
  }

  clear() { this.#storage().removeItem(STORAGE_KEY); }
}
