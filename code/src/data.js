// Fictional sample data and user-facing messages (single source of truth).
export const EVENTS = [
  { id: "E1", title: "AI Club Meetup", capacity: 3, deadline: "2027-01-31" },
  { id: "E2", title: "Hackathon Briefing", capacity: 2, deadline: "2027-01-31" },
  { id: "E3", title: "Career Talk (closed)", capacity: 50, deadline: "2026-12-01" },
  { id: "E4", title: "Python Workshop", capacity: 10, deadline: "2027-01-31" },
];

export const MESSAGES = {
  NAME_REQUIRED: "Please enter your full name.",
  NAME_INVALID: "Name must be 2–60 letters (spaces, - ' . allowed).",
  EMAIL_REQUIRED: "Please enter your e-mail.",
  EMAIL_INVALID: "Please enter a valid e-mail, e.g. name@example.com.",
  EVENT_REQUIRED: "Please choose an event.",
  EVENT_UNKNOWN: "This event does not exist.",
  CLOSED: "Registration for this event is closed.",
  FULL: "This event is full.",
  DUPLICATE: "This e-mail is already registered for this event.",
  SAVE_FAILED: "Could not save your registration. Please try again.",
};
