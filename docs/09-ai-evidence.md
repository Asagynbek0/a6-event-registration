# AI-use record (Submission: AI assistant indication)

| Field | Value |
|---|---|
| **AI assistant** | **Claude (Anthropic), model Claude Opus 5.5**, in the Claude app (agent mode: cloud workspace + the built-in browser of the Claude desktop app on my computer); an independent Claude sub-agent for the code review |
| Dates | 09.12.2026 (23:00–24:00, UTC+5) |
| Subscription | No subscription bought for this assignment |
| Verification sources | Unit tests (node:test), UI tests (Playwright/Chromium), verification script `evidence/review-verify-script.mjs`, DAST script, ESLint/Semgrep/npm audit/pip-audit output, Google Sheet CSV export, AppSheet runtime observations, the assignment slides |

Author messages are quoted verbatim (Russian, with typos). AI responses are summarised where they produced code (the complete output is in the repository files named).

| # | Phase | Prompt (exact or summary) | Output used | Problems found | Changes made / verification |
|---|---|---|---|---|---|
| E-01 | Planning | *Author:* «Привет, короче, мне по этому же, то есть предмету нужно сделать assignment. Давай сделаем, пришлю потом.» + slides `Lesson_12_…Assignment_06_3.pptx` | Breakdown of Tasks 1–8, proposal: Student Event Organizer + AppSheet | — | Author agreed: «да сргласен с appsheet … сейчас» |
| E-02 | Requirements | Agent step: write user/problem/scope 150–250 words, 4–6 ACs incl. invalid input and failure, contract, example data | `docs/01-baseline.md`, `docs/04-common-tests.md` (12 cases) | — | Tests committed **before** any implementation (commit `87c6d47`) |
| E-03 | Code implementation | Agent step: vanilla JS, separate validation / core logic / output, inject date, localStorage | `code/src/*.js`, `index.html` | none at first; later 10 review findings | 12/12 unit + 12/12 UI tests on first run |
| E-04 | Security question | *Author:* «этот appsheet безопасен же да ?не украдет ничего» | Explanation: Google product, OAuth scope to Drive, fictional data only, how to revoke | — | Author: «да делай я там же регистрацию сделал» |
| E-05 | Permission | AI showed the exact OAuth scopes (all Drive files + Sheets) and asked before clicking *Allow* | — | Broad scope | *Author:* «да делай всю задание» → granted; recorded as residual risk |
| E-06 | Low-code build | Agent step: configure AppSheet columns, `Valid_If`, error texts, Ref, virtual columns, table permissions | `lowcode/appsheet-config.md` | Sheet locale separators, blocked paste, error 400 on app creation | Typed values; removed array formula; re-added tables |
| E-07 | Agentic review | Exact prompt to the sub-agent: *"You are an independent AI code reviewer. Review the code-based implementation at /home/claude/a6/code (read-only: do NOT modify any files, do NOT make automatic changes). … Review for: (1) correctness vs the contract and ACs, (2) security (XSS, injection, localStorage trust/tampering, input handling, secrets), (3) maintainability, (4) testing gaps, (5) failure handling. … Return 7–10 candidate findings … mark which findings you verified by running code vs reasoning only."* | 10 findings F-01…F-10 | F-07b and the XSS angle of F-08 unsupported | Each reproduced with my script; 7 fixed + 6 regression tests (`05-agentic-review.md`) |
| E-08 | Testing (low-code) | Agent step: run TC-01…TC-12 in the AppSheet runtime, verify against the sheet | `evidence/appsheet-test-run.md` | **TC-02 failed** — required flag set by the AI was not saved | Fixed in the editor with real clicks, retest Pass |
| E-09 | Security | Agent step: threat model, SAST/DAST/SCA | `06-security.md`, `evidence/sast-*`, `dast.txt`, `sca.txt` | Missing CSP; ESLint false positives | CSP added and verified; false positives triaged |
| E-10 | Evidence | AI asked the author to take 3 screenshots of the AppSheet app (runtime under his account) | 3 screenshots | Screenshot 2 showed E1 "full" — verified in the sheet: the author had saved a test row E1-3 | Captions written from the sheet data; added as extra manual check |

## Incorrect or unhelpful AI suggestions (and what I did)
1. **F-07b** "names like `A.` are invalid" — contradicts the contract → rejected.
2. **F-08** hint of XSS through e-mail — DAST showed no execution, e-mail is never rendered → unsupported.
3. **AI-applied AppSheet settings** (Require/Show checkboxes clicked by script) looked applied but were not saved → caught by TC-02, fixed manually.
4. **Semgrep public rules** could not be downloaded in the environment → replaced by local rules; documented that SAST missed the storage defects.
