# Task #02 — Code-based implementation

## Architecture (separation of concerns)

```
code/
├── index.html          page: event table + registration form (+ CSP meta)
├── style.css
└── src/
    ├── data.js          EVENTS (fictional) + MESSAGES (single source of user-facing text)
    ├── validation.js    INPUT VALIDATION — pure: validateRegistration(raw), normalizeEmail()
    ├── registration.js  CORE LOGIC — pure: register(store, events, raw, today), seatsLeft()
    ├── store.js         STORAGE — MemoryStore (tests) / LocalStore (browser localStorage)
    └── ui.js            USER-FACING OUTPUT — DOM wiring only, textContent, no HTML from input
```

Workflow of one submit: `ui.js` collects form values → `register()` → `validateRegistration()` (format rules) → event exists → deadline → capacity → duplicate → build code `E<id>-<n>` → `store.add()` (try/catch → `SAVE_FAILED`) → result object → `ui.js` shows message, resets form only on success, re-renders seats.

`today` is injected (`register(..., today)`), so tests are deterministic; the page accepts `?today=YYYY-MM-DD` for demo/testing (review F-09).

## Build / run

No build step and no runtime dependencies.

```bash
cd code
python3 -m http.server 8080          # open http://localhost:8080/index.html
node --test tests/unit.test.js       # 18 unit tests (12 common + 6 regression)
pip install playwright pytest && python3 -m playwright install chromium
python3 -m pytest tests/test_ui.py -v   # 12 UI tests in a real browser
python3 tests/dast_checks.py         # safe runtime security checks (local server only)
npx eslint src                       # SAST (ESLint + eslint-plugin-security)
```

ES modules require serving over HTTP (opening `index.html` as `file://` will not load modules).

## Demonstration
Screenshots from the UI test run (`evidence/screenshots/`): `00-baseline.png` (starting version), `code-tc01-success.png`, `code-tc02-empty-name.png`, `code-tc06-duplicate.png`, `code-tc09-full.png`, `code-tc10-closed.png`, `code-tc12-save-failed.png`.

## AI prompts, substantive edits and my own decisions

| # | Prompt / step (summary) | AI output used | My decision / edit |
|---|---|---|---|
| 1 | "Write the feature contract and 4–6 ACs for event registration incl. invalid input and failure handling" | ACs AC-1…AC-6, error table | Kept one shared `MESSAGES` table so both implementations show the same texts |
| 2 | "Implement in vanilla JS with validation, core logic and UI in separate modules; inject today's date" | `validation.js`, `registration.js`, `store.js`, `ui.js` | Chose localStorage (no backend) to keep the demo free and offline; rule order fixed in the contract |
| 3 | "Write unit + Playwright tests for TC-01…TC-12" | `unit.test.js`, `test_ui.py` | TC-12 simulates storage failure by overriding `Storage.prototype.setItem` — a real failure path, not a mocked result |
| 4 | Independent agentic review (Task #05) | 10 findings | Verified each with `evidence/review-verify-script.mjs`; fixed 7, rejected/deferred the rest (see 05-agentic-review.md) |
| 5 | DAST found no CSP | — | Added CSP meta tag myself; verified an injected inline script does not run |
