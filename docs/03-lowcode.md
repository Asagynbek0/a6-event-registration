# Task #03 — Low-code / no-code implementation (Google AppSheet)

- **Platform:** Google AppSheet, free prototype plan (no subscription bought), author's Google account; data in Google Sheet *A6 Student Event Organizer (AppSheet data)*.
- **App:** *A6 Event Registration* — `https://www.appsheet.com/start/23ac67cb-62f0-4a94-b4dd-7f14b5192243` (prototype, visible only to the creator).
- **Same feature:** same inputs (FullName, Email, EventId), same rules (format, deadline, capacity, duplicate), same outputs (code `E<id>-<n>`, seats left, same error texts) and the same 4 fictional events.
- **Full configuration (all expressions):** `lowcode/appsheet-config.md`. **Data export:** `lowcode/registrations-export.csv`.

## How the rules map to platform features
| Contract rule | AppSheet feature |
|---|---|
| Required fields | Column *Require?* |
| Name 2–60, allowed characters | `Valid_If` with `LEN`, `CONTAINS`, `EXTRACTNUMBERS` (no regex available) |
| E-mail format + duplicate per event (case/space-insensitive) | `Valid_If` with `SPLIT`, `FILTER`, `LOWER(TRIM())`; error text chosen with `IF` |
| Deadline / capacity | `Valid_If` on the `EventId` Ref column using `[EventId].[Deadline]`, `COUNT(SELECT(...))`; error text via `IF` |
| Confirmation code | App formula `CONCATENATE([EventId], "-", COUNT(...)+1)` |
| Seats left / confirmation | Virtual columns `SeatsLeft` (Events) and `Confirmation` (Registrations) |
| Least privilege | Events table *Read-only*; Registrations *Add only* |

## Restrictions, workarounds and incomplete parts (clearly labelled)
- **Not implemented / not testable:** storage-failure handling (AC-6, TC-12) cannot be injected on the platform → **Not testable**, not counted as Pass. AppSheet's own offline queue behaves differently from the code version (changes are queued and synced later).
- **Approximation:** name rule cannot use regex → digits and `< > = /` rejected, but other symbols (`#`, `_`, `@`) would be accepted.
- **Platform messages:** required-field error is AppSheet's fixed text "This entry is required".
- **Timing:** the confirmation virtual column shows the updated seat count only after the background sync (~5 s).
- **Setup problems and workarounds:** Sheets in Russian locale needs `;`/`\` separators; clipboard paste was blocked in the browser used, so data was typed cell by cell; an array-formula header made AppSheet fail with *error 400* on app creation → replaced with plain values and re-added the tables; the first account switch required granting AppSheet Drive/Sheets access (approved by the author).
- **Defects found by the common test suite and fixed:** LC-D1 (required flag not saved → empty name stored), LC-D2 (system columns visible in the form) — see `evidence/appsheet-test-run.md`.

## Screenshots
`evidence/screenshots/appsheet-*.png` (taken by the author on his computer, because the AppSheet runtime runs under his Google account).
