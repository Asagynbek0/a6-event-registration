# Task #08 — Final engineering decision

## Confirmed defects and fixes

| ID | Where | Defect | Fix | Verified by |
|---|---|---|---|---|
| F-01 | code | Non-array storage crashed the page | `sanitizeRows`, safe `list()` | R-F01, DAST D4 |
| F-02 | code | Corrupt storage → all registrations overwritten | refuse to write corrupt data | R-F02, DAST D4b |
| F-03 | code | Blocked localStorage crashed module load (plausible) | lazy storage + try/catch | R-F03 |
| F-04 | code | Code collision after missing row | max + 1 | R-F04 |
| F-05 | code | Duplicate rule bypass via un-normalized stored e-mail | normalize on read | R-F05 |
| F-07a | code | NFD names rejected | NFC + `\p{M}` | R-F07 |
| F-09 | code tests | UI tests would fail after 2027-01-31 | pinned date | 12/12 UI |
| D1 | code | No CSP on demo page | CSP meta | DAST D1c |
| LC-D1 | AppSheet | Required flags not saved → empty name stored | Require? re-set and saved | TC-02 retest |
| LC-D2 | AppSheet | System columns visible/editable in form, misleading "Seats left" | hidden / `Show_If` | retest form |

## Remaining limitations
- Code: data in one browser only; no server authority — a user can edit localStorage to bypass capacity (F-06 race and tampering); e-mail regex permissive (F-08); `?today=` parameter is a test hook that could be misused in a demo (affects only the user's own browser).
- AppSheet: name rule approximated (no regex), storage failure not testable, confirmation visible only after sync, prototype not deployed (paid plan for real users), definition not exportable.

## Residual security risks
- Client-side integrity only (code) — acceptable for a demo, not for a real sign-up list.
- AppSheet holds OAuth access to **all** files in the author's Drive → revoke after grading.
- Registrations contain e-mails (personal data) → sheet must stay private; only fictional data used.

## Release decision

**Code-based version: Ready with conditions** — ready as a single-user demo / class prototype (all 12 common tests + 18 regression/unit tests pass, no known XSS, CSP in place). Conditions before real use: server-side storage with atomic capacity/duplicate checks, stricter e-mail validation, remove or protect the `?today=` hook, send security headers from the host.

**AppSheet version: Not ready** for release — TC-12 cannot be verified, name rule deviates from the contract, and deployment needs a paid plan; acceptable only as an internal prototype.

## Reflection (≈180 words)

The AI assistant was most useful for speed and for finding failure paths I had not thought about. It produced the contract, code and 24 tests in minutes, and the independent review agent found real integrity defects — corrupt storage overwriting all registrations, and a duplicate check that trusted stored data — which none of my common tests or the SAST tools detected. It was also useful in AppSheet, where it wrote the expressions for deadline, capacity and duplicates.

But it was not always right. The reviewer called contract-conforming names like "A." a bug and hinted at an XSS risk that DAST showed was not exploitable. In AppSheet, settings the assistant applied through scripted clicks were silently not saved, so an empty name was stored; only the common test suite revealed it. Timing numbers also need care, because an agent clicking through a GUI is not a human developer.

Human verification decided every outcome: I reproduced each finding with a script before fixing it, kept evidence files, and rejected what contradicted the contract.

**Next improvement to prioritise:** move registrations to a small server API with atomic capacity and duplicate checks, so the rules cannot be bypassed from the browser.
