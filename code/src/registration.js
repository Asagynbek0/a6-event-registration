// Core business logic: deadline, capacity, duplicate, confirmation code.
import { normalizeEmail, validateRegistration } from "./validation.js";

export function seatsLeft(event, registrations) {
  const taken = registrations.filter((r) => r.eventId === event.id).length;
  return event.capacity - taken;
}

/**
 * register(store, events, raw, today) -> result
 *   success: { ok: true, code, seatsLeft, registration }
 *   failure: { ok: false, errors: { field: CODE } }  (nothing stored)
 * `today` is an ISO date string "YYYY-MM-DD" (injected for testability).
 */
export function register(store, events, raw, today) {
  const v = validateRegistration(raw);
  if (!v.ok) return v;
  const { fullName, email, eventId } = v.value;

  const event = events.find((e) => e.id === eventId);
  if (!event) return { ok: false, errors: { eventId: "EVENT_UNKNOWN" } };
  if (today > event.deadline) return { ok: false, errors: { form: "CLOSED" } };

  let all;
  try { all = store.list(); } catch { return { ok: false, errors: { form: "SAVE_FAILED" } }; }
  if (seatsLeft(event, all) <= 0) return { ok: false, errors: { form: "FULL" } };
  if (all.some((r) => r.eventId === eventId && normalizeEmail(r.email) === email)) {
    return { ok: false, errors: { email: "DUPLICATE" } };
  }

  // max existing number + 1, so a missing/edited row can never produce a duplicate code (review F-04)
  const used = all.filter((r) => r.eventId === eventId).map((r) => Number(String(r.code ?? "").split("-")[1]) || 0);
  const n = Math.max(0, ...used) + 1;
  const registration = {
    id: `${eventId}-${n}`,
    eventId,
    fullName,
    email,
    code: `${eventId}-${n}`,
    createdAt: new Date().toISOString(),
  };
  try {
    store.add(registration);
  } catch {
    return { ok: false, errors: { form: "SAVE_FAILED" } };
  }
  return { ok: true, code: registration.code, seatsLeft: seatsLeft(event, store.list()), registration };
}
