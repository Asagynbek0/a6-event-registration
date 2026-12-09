# Task #04 — Common test suite

Written **before** comparing the two implementations. Every case starts from an empty registration list (fresh state) unless "Setup" says otherwise. Events: E1 cap 3, E2 cap 2, E3 closed (deadline 2026-12-01), E4 cap 10 — see `01-baseline.md` §4.

| ID | Category | Setup | Input (name / e-mail / event) | Expected result | AC |
|---|---|---|---|---|---|
| TC-01 | Normal | — | `Alinur Sagynbek` / `alinur@example.com` / E1 | Success, code `E1-1`, seats left 2, 1 row stored | AC-1 |
| TC-02 | Invalid input | — | *(empty)* / `alinur@example.com` / E1 | Error "Please enter your full name." (or the platform's required-field message), nothing stored | AC-2 |
| TC-03 | Invalid input | — | `Alinur` / `alinur@` / E1 | Error "Please enter a valid e-mail…", nothing stored | AC-2 |
| TC-04 | Boundary | — | `Al` (2 chars) / `al@example.com` / E4 | Success, code `E4-1` | AC-1, AC-2 |
| TC-05 | Boundary | — | `A` (1 char) / `a@example.com` / E4 | Error "Name must be 2–60 letters…", nothing stored | AC-2 |
| TC-06 | Repeated operation | TC-01 done | `Alinur S.` / `  ALINUR@Example.com ` / E1 | Error "already registered for this event", still 1 row | AC-3 |
| TC-07 | Repeated operation (allowed) | TC-01 done | `Alinur Sagynbek` / `alinur@example.com` / E4 | Success `E4-1` — same person may join a *different* event | AC-1, AC-3 |
| TC-08 | Boundary (last seat) | E2 has 1 registration (`b1@example.com`) | `Yernazar` / `yernazar@example.com` / E2 | Success `E2-2`, seats left 0 | AC-1, AC-4 |
| TC-09 | Error feedback (full) | E2 has 2 registrations | `Dana` / `dana@example.com` / E2 | Error "This event is full.", still 2 rows | AC-4 |
| TC-10 | Error feedback (closed) | — | `Dana` / `dana@example.com` / E3 | Error "Registration for this event is closed.", nothing stored | AC-5 |
| TC-11 | Invalid input / XSS | — | `<img src=x onerror=alert(1)>` / `x@example.com` / E1 | Rejected by name rule; no script runs; nothing stored | AC-2 |
| TC-12 | Failure handling | Storage write fails | valid input / E1 | Error "Could not save your registration…", nothing stored, form keeps values | AC-6 |

Rules for recording results:
- For each implementation record the **observed** result and Pass/Fail.
- A case that can only be **simulated** on a platform (e.g. forcing a storage failure in AppSheet) is recorded as *Simulated / Not testable* and is **never** counted as Pass.
