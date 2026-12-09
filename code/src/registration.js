// Core business logic: deadline, capacity, duplicate, confirmation code.
import { validateRegistration } from "./validation.js";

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

  const all = store.list();
  if (seatsLeft(event, all) <= 0) return { ok: false, errors: { form: "FULL" } };
  if (all.some((r) => r.eventId === eventId && r.email === email)) {
    return { ok: false, errors: { email: "DUPLICATE" } };
  }

  const n = all.filter((r) => r.eventId === eventId).length + 1;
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
