# Task #01 — Baseline and requirements

**Student:** Alinur Sagynbek · ID 24B031984 · KBTU SITE, Information Systems (no fixed group) · Assignment #06
**Application:** Student Event Organizer (fictional data) · **Feature:** Event registration with capacity, deadline and duplicate rules

## 1. User, problem, feature and scope (≈190 words)

**User.** A university student who wants to attend a club event (meetup, workshop, career talk), and the club organizer who needs an accurate attendee list.

**Problem.** Clubs usually collect sign-ups in chats or a shared spreadsheet. People write their names twice, misspell e-mail addresses, sign up after registration closed, or exceed the room capacity, and the organizer finds out only on the day of the event.

**Feature.** *Register for an event.* The student enters a full name and e-mail and selects one event. The system validates the input and checks three business rules — the event's registration deadline has not passed, a free seat remains, and the same e-mail is not already registered for that event. On success the registration is stored and the student receives a confirmation code and the number of remaining seats. On failure a specific, human-readable error is shown and nothing is stored.

**Scope.** One feature, implemented twice with identical inputs, outputs and rules: (1) code-based — HTML/JavaScript; (2) no-code — Google AppSheet on a Google Sheet. Out of scope: login, payments, e-mail sending, editing or cancelling registrations, real student records. All data is fictional.

## 2. Acceptance criteria

| ID | Given / When / Then |
|---|---|
| AC-1 | **Given** an open event with free seats, **when** a student submits a valid name and e-mail, **then** the registration is stored, a confirmation code `<EVENT_ID>-<n>` is shown (n = registration number for that event) and remaining seats decrease by 1. |
| AC-2 | **Given** an empty or invalid field (name < 2 or > 60 chars or containing characters other than letters, spaces, `-` `'` `.`; e-mail not in `local@domain.tld` form), **when** the student submits, **then** a field-specific error is shown and nothing is stored. |
| AC-3 | **Given** the e-mail is already registered for the selected event (comparison ignores case and surrounding spaces), **when** the student submits, **then** the error "This e-mail is already registered for this event" is shown and nothing is stored. |
| AC-4 | **Given** the event has no free seats, **when** the student submits, **then** the error "This event is full" is shown and nothing is stored. |
| AC-5 | **Given** today's date is after the event's registration deadline, **when** the student submits, **then** the error "Registration for this event is closed" is shown and nothing is stored. |
| AC-6 | **Given** saving fails (storage unavailable or write error), **when** the student submits, **then** the message "Could not save your registration. Please try again." is shown, no partial registration remains, and the form keeps the entered values. |

## 3. Inputs, outputs and rules (feature contract)

| Input | Type | Rule |
|---|---|---|
| `fullName` | text | required; trimmed; 2–60 characters; letters (any alphabet incl. Kazakh/Cyrillic), spaces, hyphen, apostrophe, dot |
| `email` | text | required; trimmed and lower-cased; pattern `local@domain.tld`; max 100 chars |
| `eventId` | choice | required; must be one of the existing events |

Rule order (first failing rule produces the error): required/format → event exists → deadline (R5) → capacity (R6) → duplicate (R7).

| Output | Success | Failure |
|---|---|---|
| Message | "Registered! Your code: E1-1. Seats left: 2" | specific error text (table below) |
| State | registration row added (id, eventId, fullName, email, code, createdAt) | unchanged |

| Error code | Message |
|---|---|
| NAME_REQUIRED | Please enter your full name. |
| NAME_INVALID | Name must be 2–60 letters (spaces, - ' . allowed). |
| EMAIL_REQUIRED | Please enter your e-mail. |
| EMAIL_INVALID | Please enter a valid e-mail, e.g. name@example.com. |
| EVENT_REQUIRED | Please choose an event. |
| EVENT_UNKNOWN | This event does not exist. |
| CLOSED | Registration for this event is closed. |
| FULL | This event is full. |
| DUPLICATE | This e-mail is already registered for this event. |
| SAVE_FAILED | Could not save your registration. Please try again. |

## 4. Example data (fictional)

| eventId | title | capacity | deadline |
|---|---|---|---|
| E1 | AI Club Meetup | 3 | 2027-01-31 |
| E2 | Hackathon Briefing | 2 | 2027-01-31 |
| E3 | Career Talk (closed) | 50 | 2026-12-01 |
| E4 | Python Workshop | 10 | 2027-01-31 |

All tests start from **zero registrations**. Example: register "Alinur Sagynbek", "alinur@example.com" for E1 → `E1-1`, seats left 2.

## 5. Starting version and environment

- Starting version: commit `baseline: event list only` — a page that lists the 4 events with capacity and deadline but has **no registration feature** (screenshot `evidence/screenshots/00-baseline.png`).
- Code environment: Linux cloud workspace, Node.js 22.23, Chromium (Playwright 1.x) for UI tests; no runtime dependencies.
- No-code environment: Google AppSheet (free prototype plan) on a Google Sheet, author's Google account; tested in the AppSheet preview in the Claude desktop app's built-in browser (Chromium).
- AI assistant: Claude (Anthropic), model Claude Opus 5.5, in the Claude app (agent mode). 09–10.12.2026.
