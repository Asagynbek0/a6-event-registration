// Input validation: pure functions, no DOM, no storage.
const NAME_RE = /^\p{L}[\p{L}\p{M} .'-]*$/u; // \p{M}: combining marks (review F-07)
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeEmail(email) {
  return String(email ?? "").trim().toLowerCase();
}

/** Returns { ok: true, value } or { ok: false, errors: { field: CODE } }. */
export function validateRegistration(raw) {
  const fullName = String(raw?.fullName ?? "").normalize("NFC").trim();
  const email = normalizeEmail(raw?.email);
  const eventId = String(raw?.eventId ?? "").trim();
  const errors = {};

  if (fullName === "") errors.fullName = "NAME_REQUIRED";
  else if ([...fullName].length < 2 || [...fullName].length > 60 || !NAME_RE.test(fullName)) errors.fullName = "NAME_INVALID";

  if (email === "") errors.email = "EMAIL_REQUIRED";
  else if (email.length > 100 || !EMAIL_RE.test(email)) errors.email = "EMAIL_INVALID";

  if (eventId === "") errors.eventId = "EVENT_REQUIRED";

  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, value: { fullName, email, eventId } };
}
