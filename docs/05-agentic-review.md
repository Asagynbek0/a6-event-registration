# Task #05 — Agentic code review

## Set-up
- **Reviewer:** an independent Claude sub-agent (general-purpose), started from the main session with **read-only instructions** ("do NOT modify any files, do NOT make automatic changes").
- **Scope:** correctness vs contract/ACs, security, maintainability, testing gaps, failure handling of `code/`.
- **Exact prompt:** see `03_AI_Evidence` (E-07). The agent ran the unit tests and small Node scripts; it marked each finding [V] verified by running code or [R] reasoning only.
- **My verification:** every candidate was re-checked independently with `evidence/review-verify-script.mjs` (output before fixes: `evidence/review-verification-before.txt`, after: `review-verification-after.txt`) and by reading the code.

## Findings and classification

| ID | Finding (agent) | Location | Classification | Evidence (mine) | Action |
|---|---|---|---|---|---|
| F-01 | Non-array value in localStorage crashes `seatsLeft`/page | `store.js:13`, `registration.js:5` | **Confirmed** | stored `null` → `TypeError: Cannot read properties of null (reading 'filter')`; `{}` → `registrations.filter is not a function` | **Fixed**: `sanitizeRows()`; `list()` returns `[]`, save → `SAVE_FAILED` (test R-F01, DAST D4) |
| F-02 | Corrupt JSON treated as empty → next save overwrites all data | `store.js:14–19` | **Confirmed** | corrupt string → registration returned E1-1 and key contained only the new row | **Fixed**: corrupt ≠ empty; `add()` refuses to write (test R-F02, DAST D4b: data kept "oops") |
| F-03 | `window.localStorage` read at module load; blocked storage (SecurityError) crashes UI | `ui.js:6`, `store.js:11` | **Plausible / unverified** in a real browser (not reproduced); logic confirmed with a throwing storage stub | `LocalStore(() => {throw})` → before fix: exception | **Fixed defensively**: lazy storage getter + try/catch (test R-F03) |
| F-04 | Code = count+1 collides if a row is missing | `registration.js:30–36` | **Confirmed** (reachable only through edited/tampered storage; the UI has no delete) | stored [E1-2] → new code E1-2 | **Fixed**: max existing n + 1 (test R-F04) |
| F-05 | Duplicate check trusts stored e-mails are normalized | `registration.js:26` | **Confirmed** | stored `ALINUR@example.com` → `alinur@example.com` accepted (E1-2) | **Fixed**: normalize on read and compare (test R-F05) |
| F-06 | Two tabs can both pass capacity/duplicate checks (non-atomic read-modify-write) | `store.js`, `registration.js` | **Plausible / unverified** (race not reproduced) | — | **Deferred** — documented as limitation (client-only demo, no server) |
| F-07a | NFD names (combining marks) rejected; length counts UTF-16 units | `validation.js:2,17` | **Confirmed** | `"Älia"` → invalid | **Fixed**: `normalize("NFC")`, `\p{M}`, `[...s].length` (test R-F07) |
| F-07b | Names like `"A."` / `"A--"` accepted | `validation.js` | **Unsupported** as a defect | Contract allows 2–60 chars of letters, spaces, `- ' .` starting with a letter — behaviour matches the contract | Rejected (contract decision; may tighten later) |
| F-08 | E-mail regex is loose (`a@b..c` accepted) | `validation.js:3` | **Confirmed (low)**; the claimed XSS angle is **unsupported** (e-mail never rendered; DAST D2/D3 no execution) | `a@b..c` → valid | Deferred — same tolerance as the AppSheet version; listed as limitation |
| F-09 | UI tests use the real clock; all events close 2027-01-31 → tests start failing 2027-02-01 | `tests/test_ui.py` | **Confirmed** | deadlines in `data.js` vs real `Date()` in `ui.js` | **Fixed**: `?today=` parameter, tests pinned to 2026-12-10 |
| F-10 | Storage key duplicated; reset bypasses store, no confirmation | `ui.js:57` | **Confirmed (low)** | code reading | **Fixed partly**: `store.clear()` + `confirm()`; `id`/`code` duplication kept |

**Summary:** 10 candidates investigated (11 items with F-07 split) → 8 confirmed, 2 plausible/unverified, 1 unsupported (+ the XSS angle of F-08 unsupported). **7 meaningful issues fixed** (F-01, F-02, F-03, F-04, F-05, F-07a, F-09) with 6 new regression tests; all 18 unit + 12 UI tests pass after the fixes.

## What the review showed about AI reviewers
- Strong at data-integrity and failure-path problems that my test suite did not cover (F-01, F-02 — the common tests never put corrupt data into storage).
- Over-reach: F-07b treats contract-conforming behaviour as a bug, and the XSS hint in F-08 was not exploitable. Without checking against the contract these would have led to unnecessary changes.
- SAST with ESLint security plugin and my Semgrep rules found **none** of F-01…F-05; ESLint reported 3 "object injection" warnings in `ui.js` (`MESSAGES[errors[field]]`) which are **false positives** — keys come from internal constants, not user input.
