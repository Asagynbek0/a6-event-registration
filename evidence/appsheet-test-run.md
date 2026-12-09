# AppSheet test run — 09.12.2026 (UTC+5), app "A6 Event Registration", runtime in browser (375×812)

Observations were read from the live AppSheet page (form state, validation text) and verified against the Google Sheet (CSV export `lowcode/registrations-export.csv`). Run in sequence on shared data (not reset between cases).

| Case | Input | Observed | Result |
|---|---|---|---|
| TC-01 | Alinur Sagynbek / alinur@example.com / E1 | Saved row E1-1; Events E1 SeatsLeft 3→2; Confirmation "Registered! Your code: E1-1. Seats left: 2" (after sync) | Pass |
| TC-06 | Alinur S. / "  ALINUR@Example.com " / E1 | "This e-mail is already registered for this event." form not saved | Pass |
| TC-05 | A / a@example.com / E4 | "Name must be 2–60 letters (spaces, - ' . allowed)." not saved | Pass |
| TC-04 | Al / al@example.com / E4 | Saved E4-1 | Pass |
| TC-07 | Alinur Sagynbek / alinur@example.com / E4 | Saved E4-2 (n=2 because TC-04 ran first on shared data) | Pass |
| TC-02 (run 1) | (empty) / tc02@example.com / E1 | **Saved a row with empty FullName (E1-2)** — Required flag had not been stored | **Fail** → defect LC-D1 |
| TC-03 | Alinur / alinur@ / E1 | "Please enter a valid e-mail, e.g. name@example.com." not saved | Pass |
| TC-11 | `<img src=x onerror=alert(1)>` / x@example.com / E1 | Name error shown, no dialog, no injected `<img>`, not saved | Pass |
| TC-10 | Dana / dana@example.com / E3 | "Registration for this event is closed." not saved | Pass |
| TC-08 setup | Bekzat / b1@example.com / E2 | Saved E2-1 | (setup) |
| TC-08 | Yernazar / yernazar@example.com / E2 | Saved E2-2 (last seat) | Pass |
| TC-09 | Dana / dana@example.com / E2 | "This event is full." not saved | Pass |
| TC-12 | Storage failure | Cannot be injected in AppSheet | Not testable |
| TC-02 (retest after fix) | (empty) / tc02b@example.com / E4 | "This entry is required", not saved | Pass |

Defects found in the no-code build:
- **LC-D1** Required flags for FullName/Email set in the editor were not saved → empty name stored (TC-02). Fixed by ticking *Require?* in the column dialog and re-saving; retest Pass. The invalid row `fdf4d4f8` is kept in the sheet as evidence.
- **LC-D2** System columns (RegId, Code, CreatedAt, Confirmation) visible and editable in the form; Confirmation showed "Seats left" before saving (misleading, e.g. "E2-3. Seats left: 0" for a full event). Fixed: RegId/CreatedAt hidden, Code/Confirmation `Show_If = CONTEXT("ViewType") <> "Form"`.
- **LC-D3** Confirmation text appears only after sync (shows stale seat count for ~5 s). Not fixed — platform behaviour, documented.

## Manual check by the author (09.12.2026 23:56–24:00)
The author registered `test / test@example.com` on E1 (saved as E1-3, E1 now full: 3/3), then opened a new form for E1 with an empty name and the same e-mail and pressed Save. AppSheet showed three rule messages at once — **"This event is full."**, **"This entry is required"**, **"This e-mail is already registered for this event."** — and did not save (screenshot `appsheet-2-form-validation-errors.png`). This independently re-confirms TC-02 (after fix), TC-06 and TC-09 on the live app.
