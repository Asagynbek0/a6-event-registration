# AppSheet implementation — configuration export (Task #03)

AppSheet (free prototype plan) does not offer a file export of the app definition, so the full configuration is recorded here as text. Data source: Google Sheet `A6 Student Event Organizer (AppSheet data)` (tabs `Events`, `Registrations`), owner account of the author. App: `A6 Event Registration` (prototype, not deployed).

## Tables
| Table | Update mode | Why |
|---|---|---|
| Events | **Read-only** | Students must not change events (least privilege) |
| Registrations | **Add only** (no Update / Delete) | A student can register but cannot edit or delete anyone's registration |

## Events columns
| Column | Type | Key | Formula |
|---|---|---|---|
| EventId | Text | ✔ | — |
| Title | Text | | — |
| Capacity | Number | | — |
| Deadline | Date | | — |
| SeatsLeft (virtual) | Number | | `[Capacity] - COUNT(SELECT(Registrations[RegId], [EventId] = [_THISROW].[EventId]))` |

## Registrations columns
| Column | Type | Show | Required | Rule / formula |
|---|---|---|---|---|
| RegId | Text (key) | No | — | Initial value `UNIQUEID()` |
| EventId | Ref → Events | Yes | Yes | Valid_If `AND(TODAY() <= [EventId].[Deadline], COUNT(SELECT(Registrations[RegId], [EventId] = [_THISROW].[EventId])) < [EventId].[Capacity])`; error `IF(TODAY() > [EventId].[Deadline], "Registration for this event is closed.", "This event is full.")` |
| FullName | Name | Yes | Yes | Valid_If `AND(LEN(TRIM([FullName])) >= 2, LEN(TRIM([FullName])) <= 60, NOT(CONTAINS([FullName], "<")), NOT(CONTAINS([FullName], ">")), NOT(CONTAINS([FullName], "=")), NOT(CONTAINS([FullName], "/")), ISBLANK(EXTRACTNUMBERS([FullName])))`; error `"Name must be 2–60 letters (spaces, - ' . allowed)."` |
| Email | Email | Yes | Yes | Valid_If `AND(COUNT(SPLIT(TRIM([Email]), "@")) = 2, LEN(INDEX(SPLIT(TRIM([Email]), "@"), 1)) > 0, CONTAINS(INDEX(SPLIT(TRIM([Email]), "@"), 2), "."), ISBLANK(FILTER("Registrations", AND([EventId] = [_THISROW].[EventId], LOWER(TRIM([Email])) = LOWER(TRIM([_THISROW].[Email])), [RegId] <> [_THISROW].[RegId]))))`; error `IF(ISNOTBLANK(FILTER(...same...)), "This e-mail is already registered for this event.", "Please enter a valid e-mail, e.g. name@example.com.")` |
| Code | Text | `CONTEXT("ViewType") <> "Form"` | — | App formula `CONCATENATE([EventId], "-", COUNT(SELECT(Registrations[RegId], [EventId] = [_THISROW].[EventId])) + 1)` |
| CreatedAt | DateTime | No | — | Initial value `NOW()` |
| Confirmation (virtual) | Text | `CONTEXT("ViewType") <> "Form"` | — | `CONCATENATE("Registered! Your code: ", [Code], ". Seats left: ", [EventId].[Capacity] - COUNT(SELECT(Registrations[RegId], [EventId] = [_THISROW].[EventId])))` |

## Platform restrictions and workarounds
| Restriction | Workaround / effect |
|---|---|
| No regular expressions in AppSheet expressions | Name rule approximated: length 2–60, no digits, no `< > = /`. Other symbols (e.g. `#`, `_`) are accepted — **deviation from the code version** |
| `Valid_If` is not evaluated on blank values | Required flag needed separately (defect LC-D1 found by TC-02) |
| Required-field message is fixed by the platform ("This entry is required") | Accepted by TC-02 ("or the platform's required-field message") |
| Email is stored as typed (case/spaces kept); comparison normalizes with `LOWER(TRIM())` | Duplicate rule works; stored data is less normalized than the code version |
| Confirmation code computed from row count | Same algorithm as code version; both have a race under concurrent writes (see security / limitations) |
| No way to inject a storage failure | TC-12 **not testable** on the platform (recorded as Not testable, not counted as Pass) |
| Free prototype: app not deployed, max 10 test users, "Preview" banner | Testing done as the app creator in the AppSheet runtime |
| No export of app definition on free plan | Configuration recorded in this file; data exported as CSV |
| Russian-locale Google Sheets uses `;` and `\` separators; clipboard paste blocked in the browser used | Data typed cell by cell; initial array formula removed because AppSheet could not read a formula header (error 400 on app creation) |
