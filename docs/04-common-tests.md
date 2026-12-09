# Task #04 — Common test suite and results

Written **before** comparing the two implementations (commit `87c6d47`, together with the baseline). Events: E1 cap 3, E2 cap 2, E3 closed (deadline 2026-12-01), E4 cap 10. Code tests start from empty state each time; the AppSheet run was sequential on shared data (codes may differ by n, the *rule* n = existing + 1 is what is checked).

## Test cases

| ID | Category | Setup | Input (name / e-mail / event) | Expected result | AC |
|---|---|---|---|---|---|
| TC-01 | Normal | — | Alinur Sagynbek / alinur@example.com / E1 | Success, code E1-1, seats left 2, 1 row stored | AC-1 |
| TC-02 | Invalid input | — | *(empty)* / alinur@example.com / E1 | Error "Please enter your full name." (or the platform's required-field message), nothing stored | AC-2 |
| TC-03 | Invalid input | — | Alinur / alinur@ / E1 | Error "Please enter a valid e-mail…", nothing stored | AC-2 |
| TC-04 | Boundary | — | Al (2 chars) / al@example.com / E4 | Success, code E4-n | AC-1, AC-2 |
| TC-05 | Boundary | — | A (1 char) / a@example.com / E4 | Error "Name must be 2–60 letters…", nothing stored | AC-2 |
| TC-06 | Repeated operation | TC-01 done | Alinur S. / "␣␣ALINUR@Example.com␣" / E1 | Error "already registered for this event", still 1 row | AC-3 |
| TC-07 | Repeated operation (allowed) | TC-01 done | Alinur Sagynbek / alinur@example.com / E4 | Success (different event) | AC-1, AC-3 |
| TC-08 | Boundary (last seat) | E2 has 1 registration | Yernazar / yernazar@example.com / E2 | Success E2-2, seats left 0 | AC-1, AC-4 |
| TC-09 | Error feedback (full) | E2 has 2 registrations | Dana / dana@example.com / E2 | Error "This event is full.", still 2 rows | AC-4 |
| TC-10 | Error feedback (closed) | — | Dana / dana@example.com / E3 | Error "Registration for this event is closed.", nothing stored | AC-5 |
| TC-11 | Invalid input / XSS | — | `<img src=x onerror=alert(1)>` / x@example.com / E1 | Rejected; no script runs; nothing stored | AC-2 |
| TC-12 | Failure handling | Storage write fails | valid / E1 | Error "Could not save your registration…", nothing stored, form keeps values | AC-6 |

## Results

| ID | Expected | Code-based observed | Code | Low-code (AppSheet) observed | Low-code |
|---|---|---|---|---|---|
| TC-01 | E1-1, seats 2 | "Registered! Your code: E1-1. Seats left: 2", 1 row | **Pass** | Row E1-1 saved; SeatsLeft 2; confirmation correct after sync (~5 s) | **Pass** |
| TC-02 | name required | "Please enter your full name.", 0 rows | **Pass** | Run 1: **row with empty name saved** (LC-D1). After fix: "This entry is required", not saved | **Fail → Pass after fix** |
| TC-03 | e-mail error | "Please enter a valid e-mail, e.g. name@example.com." | **Pass** | Same text, not saved | **Pass** |
| TC-04 | success | "…E4-1…" | **Pass** | Saved E4-1 | **Pass** |
| TC-05 | name error | "Name must be 2–60 letters…" | **Pass** | Same text, not saved | **Pass** |
| TC-06 | duplicate error | "This e-mail is already registered for this event.", 1 row | **Pass** | Same text, not saved | **Pass** |
| TC-07 | success | E4-1, 2 rows | **Pass** | Saved (E4-2 on shared data) | **Pass** |
| TC-08 | E2-2, seats 0 | "…E2-2. Seats left: 0" | **Pass** | Saved E2-2 | **Pass** |
| TC-09 | full error | "This event is full.", 2 rows | **Pass** | "This event is full.", not saved | **Pass** |
| TC-10 | closed error | "Registration for this event is closed." | **Pass** | Same text, not saved | **Pass** |
| TC-11 | rejected, no script | name error, 0 dialogs, 0 `<img>` | **Pass** | name error, 0 dialogs, 0 injected `<img>` | **Pass** |
| TC-12 | save-failure message | "Could not save your registration…", values kept, 0 rows | **Pass** | Cannot inject storage failure on the platform | **Not testable** |
| **Total** | | | **12 / 12** | | **10 / 12 first run (TC-02 fail, TC-12 not testable); 11 / 12 after fix** |

Evidence: `evidence/unit-test-run.txt`, `evidence/ui-test-run.txt`, screenshots `evidence/screenshots/code-*.png`; `evidence/appsheet-test-run.md`, `lowcode/registrations-export.csv` (row `fdf4d4f8` = the TC-02 failure), AppSheet screenshots.
