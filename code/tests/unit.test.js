// Common test suite TC-01..TC-12 against the core logic (node --test).
import { test } from "node:test";
import assert from "node:assert/strict";
import { EVENTS } from "../src/data.js";
import { register } from "../src/registration.js";
import { MemoryStore } from "../src/store.js";

const TODAY = "2026-12-10";
const reg = (store, fullName, email, eventId) => register(store, EVENTS, { fullName, email, eventId }, TODAY);

test("TC-01 normal registration", () => {
  const s = new MemoryStore();
  const r = reg(s, "Alinur Sagynbek", "alinur@example.com", "E1");
  assert.equal(r.ok, true); assert.equal(r.code, "E1-1"); assert.equal(r.seatsLeft, 2); assert.equal(s.list().length, 1);
});
test("TC-02 empty name", () => {
  const s = new MemoryStore();
  assert.deepEqual(reg(s, "", "alinur@example.com", "E1").errors, { fullName: "NAME_REQUIRED" });
  assert.equal(s.list().length, 0);
});
test("TC-03 invalid e-mail", () => {
  const s = new MemoryStore();
  assert.deepEqual(reg(s, "Alinur", "alinur@", "E1").errors, { email: "EMAIL_INVALID" });
  assert.equal(s.list().length, 0);
});
test("TC-04 name of exactly 2 chars accepted", () => {
  const r = reg(new MemoryStore(), "Al", "al@example.com", "E4");
  assert.equal(r.ok, true); assert.equal(r.code, "E4-1");
});
test("TC-05 name of 1 char rejected", () => {
  const s = new MemoryStore();
  assert.deepEqual(reg(s, "A", "a@example.com", "E4").errors, { fullName: "NAME_INVALID" });
  assert.equal(s.list().length, 0);
});
test("TC-06 duplicate e-mail ignoring case and spaces", () => {
  const s = new MemoryStore();
  reg(s, "Alinur Sagynbek", "alinur@example.com", "E1");
  assert.deepEqual(reg(s, "Alinur S.", "  ALINUR@Example.com ", "E1").errors, { email: "DUPLICATE" });
  assert.equal(s.list().length, 1);
});
test("TC-07 same person, different event allowed", () => {
  const s = new MemoryStore();
  reg(s, "Alinur Sagynbek", "alinur@example.com", "E1");
  const r = reg(s, "Alinur Sagynbek", "alinur@example.com", "E4");
  assert.equal(r.ok, true); assert.equal(r.code, "E4-1");
});
test("TC-08 last seat", () => {
  const s = new MemoryStore();
  reg(s, "Bekzat", "b1@example.com", "E2");
  const r = reg(s, "Yernazar", "yernazar@example.com", "E2");
  assert.equal(r.ok, true); assert.equal(r.code, "E2-2"); assert.equal(r.seatsLeft, 0);
});
test("TC-09 event full", () => {
  const s = new MemoryStore();
  reg(s, "Bekzat", "b1@example.com", "E2"); reg(s, "Yernazar", "yernazar@example.com", "E2");
  assert.deepEqual(reg(s, "Dana", "dana@example.com", "E2").errors, { form: "FULL" });
  assert.equal(s.list().length, 2);
});
test("TC-10 closed event", () => {
  const s = new MemoryStore();
  assert.deepEqual(reg(s, "Dana", "dana@example.com", "E3").errors, { form: "CLOSED" });
  assert.equal(s.list().length, 0);
});
test("TC-11 HTML/script in name rejected", () => {
  const s = new MemoryStore();
  assert.deepEqual(reg(s, "<img src=x onerror=alert(1)>", "x@example.com", "E1").errors, { fullName: "NAME_INVALID" });
  assert.equal(s.list().length, 0);
});
test("TC-12 storage failure", () => {
  const s = new MemoryStore();
  s.add = () => { throw new Error("QuotaExceededError"); };
  assert.deepEqual(reg(s, "Alinur", "alinur@example.com", "E1").errors, { form: "SAVE_FAILED" });
  assert.equal(s.list().length, 0);
});

// ---- Regression tests for agentic review findings (Task #05) ----
import { LocalStore, STORAGE_KEY } from "../src/store.js";
const fakeStorage = (raw) => { const m = new Map(raw === undefined ? [] : [[STORAGE_KEY, raw]]); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k), m }; };

test("R-F01 non-array storage does not crash; save refused", () => {
  for (const raw of ["null", "{}", "\"x\"", "5"]) {
    const s = new LocalStore(() => fakeStorage(raw));
    assert.deepEqual(s.list(), []);
    assert.deepEqual(reg(s, "Alinur", "alinur@example.com", "E1").errors, { form: "SAVE_FAILED" });
  }
});
test("R-F02 corrupt JSON is never overwritten", () => {
  const raw = '[{"eventId":"E1","email":"x@example.com","code":"E1-1"}, oops';
  const st = fakeStorage(raw);
  assert.deepEqual(reg(new LocalStore(() => st), "Alinur", "alinur@example.com", "E1").errors, { form: "SAVE_FAILED" });
  assert.equal(st.m.get(STORAGE_KEY), raw);
});
test("R-F03 blocked storage reports SAVE_FAILED instead of crashing", () => {
  const s = new LocalStore(() => { throw new Error("SecurityError"); });
  assert.deepEqual(s.list(), []);
  assert.deepEqual(reg(s, "Alinur", "alinur@example.com", "E1").errors, { form: "SAVE_FAILED" });
});
test("R-F04 code is max+1, never reused", () => {
  const s = new MemoryStore([{ eventId: "E1", email: "a@example.com", code: "E1-2", id: "E1-2" }]);
  assert.equal(reg(s, "Alinur", "alinur@example.com", "E1").code, "E1-3");
});
test("R-F05 duplicate check normalizes stored e-mails", () => {
  const st = fakeStorage(JSON.stringify([{ eventId: "E1", email: "ALINUR@example.com", code: "E1-1", id: "E1-1" }]));
  assert.deepEqual(reg(new LocalStore(() => st), "Alinur", "alinur@example.com", "E1").errors, { email: "DUPLICATE" });
});
test("R-F07 decomposed (NFD) names and 60 astral-free chars accepted; 61 rejected", () => {
  assert.equal(reg(new MemoryStore(), "Älia", "alia@example.com", "E4").ok, true);
  assert.equal(reg(new MemoryStore(), "A".repeat(60), "l60@example.com", "E4").ok, true);
  assert.deepEqual(reg(new MemoryStore(), "A".repeat(61), "l61@example.com", "E4").errors, { fullName: "NAME_INVALID" });
});
