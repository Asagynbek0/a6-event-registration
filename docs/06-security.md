# Task #06 — Security assessment

## 1. Threat model

| Element | Code-based (static page + localStorage) | AppSheet |
|---|---|---|
| **Assets** | Registration list (names, e-mails), event capacity integrity, page integrity | Same data in a Google Sheet; the author's Google account and Drive |
| **Trust boundaries** | Browser ↔ user input; page ↔ localStorage (any script/extension or the user can edit it); local web server ↔ browser | User ↔ AppSheet runtime; AppSheet ↔ Google Sheet (OAuth scope: all Drive files + Sheets); Google account ↔ shared links |
| **Attack surfaces** | Form fields; `?today=` URL parameter; localStorage contents; served files | App URL / sharing settings; Sheet sharing; app editor (account takeover); expressions |
| **Likely misuse** | XSS through name/e-mail; tampering storage to bypass capacity/duplicate; corrupt data to break the page; spam registrations; changing the date via `?today=` | Over-sharing the sheet or app publicly; editing/deleting others' registrations; inflated permissions of the platform; scraping e-mails |

## 2. Checks performed

| Area | Check | Result |
|---|---|---|
| Input handling | Validation rules (TC-02…TC-05, TC-11), DAST payloads (`<script>`, `"><img onerror>`, `javascript:`, SQL-like, `{{7*7}}`, 5000 chars) in both fields | All rejected before storage; 0 dialogs, 0 injected elements (`evidence/dast.txt` D2) |
| Output handling / XSS | All output via `textContent`, `new Option`; grep for `innerHTML`, `insertAdjacentHTML`, `document.write`, `eval` | None found (`evidence/sast-eslint.txt`); tampered stored HTML is never rendered (D3) |
| Injection | No SQL/server; AppSheet expressions use column references, not string concatenation of user input | Not applicable / no exposure found |
| Integrity | Corrupt / non-array / tampered storage | **Defects F-01, F-02, F-05 found and fixed**; residual: client can still edit its own storage (no server-side authority) |
| Permissions | Code: no permissions requested. AppSheet: Events read-only, Registrations add-only; OAuth grant = full Drive + Sheets for AppSheet | Least privilege inside the app; **broad platform grant** recorded as residual risk |
| Public sharing | AppSheet app is a prototype visible only to the creator; Sheet not shared | No public exposure; must stay unshared because it contains e-mails |
| Secrets | grep for keys/passwords/tokens in code; no API keys used (no LLM feature) | None found |
| Headers / CSP | Demo server sends no security headers (DAST D1) | **Added CSP meta**; injected inline script blocked (D1c). Production hosting should also send `X-Content-Type-Options`, `frame-ancestors` |

## 3. SAST, DAST, SCA — what they are and what was applied

| Technique | Meaning | Applied here | Result |
|---|---|---|---|
| **SAST** (static application security testing) | Inspect source code without running it for dangerous patterns | ESLint 9 + `eslint-plugin-security`; Semgrep with local rules for DOM-XSS sinks, eval, unvalidated JSON from storage, hard-coded secrets (public registry blocked by the network); manual grep | 0 errors; 3 *object-injection* warnings = false positives (internal keys); Semgrep 0 findings. SAST **missed** the real storage defects found by the review |
| **DAST** (dynamic testing) | Exercise the running app with hostile input, only on systems you are authorised to test | `code/tests/dast_checks.py` against the **local** demo server only; AppSheet tested only through its normal UI with fictional data (no scanning of Google systems) | XSS payloads blocked; corrupt storage handled; missing headers → CSP added |
| **SCA** (software composition analysis) | Check third-party dependencies for known vulnerabilities and licences | `npm audit` on dev tools (ESLint), `pip-audit` on test tools (Playwright, pytest) | 0 known vulnerabilities; **0 runtime dependencies** shipped to the browser (`evidence/sca.txt`) |

## 4. Agent / tool permissions and prompt-injection exposure

| Agent / tool | Permissions it had | Risk | Control |
|---|---|---|---|
| Claude main agent (cloud workspace) | Read/write project files, run shell, browser on the author's computer (Claude desktop app) incl. his Google session | Could act on real accounts; could follow instructions found in web pages | Actions limited to the task; OAuth consent and sign-in approved by the author in chat; no passwords typed by the agent; tool outputs treated as data |
| Review sub-agent | Read files, run scripts — instructed read-only | Could have edited code | Instruction "do NOT modify"; it wrote its helper scripts to /tmp only — the next commit contains only my own fixes |
| Google AppSheet | OAuth: see/edit/delete **all** Drive files + Sheets of the account | Over-broad scope; account compromise exposes Drive | Fictional data only; revoke at myaccount.google.com/permissions after grading; Events read-only, Registrations add-only |
| Prompt injection | Feature has **no LLM**; user text never reaches an AI at runtime. During development, web pages / AppSheet tips seen by the agent were not followed as instructions | Low | No LLM in product; would need input/output separation + fallback if added |

## 5. Security checklist

| Item | Code | AppSheet |
|---|---|---|
| Input validated before storage | ✅ | ✅ (approximate name rule) |
| Output encoded / no HTML from input | ✅ | ✅ (platform) |
| Failure handled without data loss | ✅ after F-01/F-02 fix | ⚠ not testable |
| Least-privilege data access | n/a (local) | ✅ read-only / add-only |
| No secrets in code | ✅ | ✅ |
| Dependencies checked | ✅ (0 runtime) | n/a (managed platform) |
| CSP / headers | ✅ CSP meta; ⚠ no server headers | ✅ platform-managed |
| Not publicly shared | ✅ local | ✅ prototype, sheet private |
| Server-side authority for capacity/duplicates | ❌ client-only (residual) | ✅ checked by AppSheet against the sheet (still race-prone) |
