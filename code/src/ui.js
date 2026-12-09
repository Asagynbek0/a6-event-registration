// User-facing output: DOM wiring only. Never inserts user input as HTML.
import { EVENTS, MESSAGES } from "./data.js";
import { register, seatsLeft } from "./registration.js";
import { LocalStore } from "./store.js";

const store = new LocalStore();
const form = document.getElementById("reg-form");
const select = document.getElementById("eventId");
const status = document.getElementById("status");
const tbody = document.querySelector("#events tbody");

// ?today=YYYY-MM-DD lets tests pin the date (review F-09); otherwise the real date is used.
function today() {
  const pinned = new URLSearchParams(location.search).get("today");
  if (pinned && /^\d{4}-\d{2}-\d{2}$/.test(pinned)) return pinned;
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function renderEvents() {
  const regs = store.list();
  tbody.replaceChildren();
  select.querySelectorAll("option[value]:not([value=''])").forEach((o) => o.remove());
  for (const e of EVENTS) {
    const tr = tbody.insertRow();
    const closed = today() > e.deadline;
    [e.id, e.title, e.capacity, seatsLeft(e, regs), e.deadline, closed ? "Closed" : "Open"]
      .forEach((v) => { tr.insertCell().textContent = v; });
    const opt = new Option(`${e.id} — ${e.title}`, e.id);
    select.add(opt);
  }
}

function showErrors(errors) {
  for (const field of ["fullName", "email", "eventId"]) {
    const el = document.getElementById(`${field}-error`);
    el.textContent = errors[field] ? MESSAGES[errors[field]] : "";
    document.getElementById(field).setAttribute("aria-invalid", errors[field] ? "true" : "false");
  }
  status.className = errors.form ? "error" : "";
  status.textContent = errors.form ? MESSAGES[errors.form] : "";
}

form.addEventListener("submit", (ev) => {
  ev.preventDefault();
  const raw = Object.fromEntries(new FormData(form));
  const result = register(store, EVENTS, raw, today());
  if (!result.ok) {
    showErrors(result.errors);
    return;
  }
  showErrors({});
  status.className = "success";
  status.textContent = `Registered! Your code: ${result.code}. Seats left: ${result.seatsLeft}`;
  form.reset();
  renderEvents();
});

document.getElementById("reset-demo").addEventListener("click", () => {
  if (!window.confirm("Delete all demo registrations?")) return;
  try { store.clear(); } catch { /* storage blocked: nothing to clear */ }
  showErrors({});
  renderEvents();
});

renderEvents();
