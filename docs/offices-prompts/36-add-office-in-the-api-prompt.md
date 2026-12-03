# Feature: Add an office in the API

## Goal

The backend gains everything adding an office needs, proven through the API before the dialog is built
(contract-first): the city search, `POST /api/teams/{teamId}/office-city-searches`, answering at most five
cities from the bundled directory of every supported country, 30 a minute per teammate; adding an office,
`POST /api/teams/{teamId}/offices`, answered 201 with the new `OfficeDto` and its forecast `Pending`; and one
office by id, `GET /api/teams/{teamId}/offices/{officeId}`, which the web app reads to fill a new card's
weather. Any teammate may add an office; the backend validates every field, settles the position, time zone
and calendar from the city alone, ignores anything else a request carries, and refuses a 51st office.

This journey adds the `@mondino/api` contract (`OfficeCity`, `NewOffice`, `searchCities`, `addOffice`,
`getOffice`) and `HttpOfficesApi`'s methods, unit-tested, but no screen: journey 37 builds the dialog on
them. Nothing a teammate sees changes, so the journey is proven through the API.

Journey 36 of `docs/journeys.md`, slice 6 of the offices plan (`docs/offices-prompts/README.md`).
Requirements: L2-063 (criteria 1 to 8), L2-064 criteria 3 and 5, L2-060 criterion 6 (the backend's part) (`docs/specs/L2.md`).

Builds on: journeys 32 to 35 (the offices read and `OfficeConditionsReader`), journeys 3 and 22 (`ICityDirectory`,
`PinCities.HoldAsync`, `NameNormaliser`, the rate limits), and journeys 6 and 30 (protecting team data and
the telemetry allow-list).

## Finish the whole feature in one run. Do not stop. (CRITICAL)

- You are authorised to take this feature all the way: reading and aligning the docs, any decision the work needs, incremental test-first implementation, progress tracking, green tests and a PR. Go through
  every phase and every slice in one continuous run. Do not pause between phases to report, ask for approval,
  or wait for "continue".
- Do not end your turn until the "Done means" list at the bottom is fully true. A partial result, a plan, or
  "the next steps would be..." is not done.
- Where the repo's instructions say "stop and ask", treat this prompt as the confirmation in advance for
  everything in scope here. Choose the simplest option that fits the existing architecture, record it (an ADR
  or the design's open-questions section, if the repo has them), and keep going.
- If a shared library, component or design asset lacks something, that is not a reason to stop. Update it
  first, as the repo's rules require, then go on.
- When a test, build or command fails, find the root cause and fix it, then go on. Never weaken a test to make
  it pass, and never skip a step quietly.
- Only stop for a real blocker you cannot resolve yourself, such as missing credentials, or an action outside
  this repo that can't be undone, such as production deploys or data changes. If that happens, finish
  everything else first, then report the blocker clearly.
- Keep track of progress (a todo list), so that nothing gets left out after context is summarised.

## Rules (read first, binding)

- Follow the repo's agent instructions exactly (`AGENTS.md`, `CONTRIBUTING.md`), especially:
  - The mocks in `docs/mocks/` are the source of truth. Where a design, a requirement or the code disagrees
    with a mock, the mock is right. A mock changes first, then `docs/design-system/`, `docs/specs/`, the ADR
    and `docs/detailed-designs/`, in that order, before any code.
  - Build nothing that has no requirement, detailed design and mock. Mondino has no chat, scheduler, presence
    tracking, precise location, feed, adverts, admins or roles. Any teammate may add an office; an office
    gives no one a role.
  - **Mondino Admin is not built.** The mocks `pages/admin-*`, `dialogs/admin-add-office`,
    `dialogs/archive-office`, `dialogs/invite-teammates` and their toasts have no L2 requirement and work
    against `AGENTS.md` (open question 17 in `docs/mocks/README.md`). Read them only where they share a piece
    with Offices; build nothing from them.
  - **Not designed, so not built** (L2-058, L2-062, open questions 16 to 20 in `docs/mocks/README.md`): how a
    teammate says which office they work from (`Teammate.OfficeId` has no public setter and no endpoint), how
    an office becomes the HQ, changing or removing an office, what an office shows once a teammate who worked
    there leaves, and what "Add an office" shows when the city search is down or the team holds 50 offices.
    "Your office", "HQ" and an office's teammates are shown as the backend gives them.
  - Use the specs' words in code, docs and UI: teammate, team, pin, city, local time, weather, status,
    offset, moment, kind, and for this feature office, HQ, "Your office", desks, opening hours, office
    status ("Open", "Closing soon", "Closed", "Closed today"), forecast, closure and local event. Never
    "people", "members", "workspace" or "admin".
  - An office's name and street address, and a holiday's or event's title and detail, are data, rendered as
    text and never as HTML. An office's street address is shown to its team, and never leaves the backend for
    an outside source. A teammate on an office's card is a name, initials and colour, and nothing more.
  - Frontend (`frontend/`, Angular): libraries `api`, `domain`, `components`, `globe` and the app `mondino`,
    in the dependency direction ESLint enforces; standalone, signals, `OnPush`, zoneless; `mo-*` selectors;
    one `name.ts` + `name.html` + `name.scss` per component with the mocks' BEM classes; tokens by role;
    every route lazy; everything acquired is released; state scoped to its route (`OfficesStore` is provided
    by `OfficesPage`); one shared, injected clock (`CLOCK`); the browser calls only the backend; rules of time
    live in `domain`'s `time/`, and which closures come next in `moments/`.
  - Backend (`backend/`, .NET): `Mondino.Domain` ← `Mondino.Application` ← `Mondino.Infrastructure` ←
    `Mondino.Api`; a controller sends one MediatR request and checks nothing itself; `TeamScopeBehaviour`
    decides who may read a team; errors are ProblemDetails with a `code`; outside sources sit behind interfaces
    with a timeout, a cache and the shared breaker (ADR 0026); time comes from `TimeProvider`; the API does not
    migrate on startup, the CLI does; seed data is idempotent; telemetry follows the allow-list (ADR 0031) and
    carries no name, email, postal code, position, street address, office name, search text, token, query
    string or body.
  - Tests: backend on EF Core InMemory with fakes and `FakeTimeProvider`, never a sleep; e2e in Playwright,
    Chromium only, page objects own selectors, fixtures answer the API and set the clock (the cast's "now",
    Monday 27 October 2025, 14:05 UTC), nothing leaves localhost. Each acceptance test names its requirements
    (`// Traces to: L2-0xx`). A rule with a table of cases also gets a direct test, one case per row. No
    architecture tests. Do not run the visual, responsive, accessibility or heap sweeps, and do not update
    baselines.
  - Lazy loading and memory come first: Offices, its store, `HttpOfficesApi` and the add-office dialog stay out
    of the initial bundle (build and read the chunk table, lesson 1 of `docs/lessons-learned.md`); raising a
    budget needs a reason in the change.
  - Where a rule names something that does not exist yet (a project, a command, a fixture, a helper, a
    folder, a document), this change adds it.
- Work through the phases below **in order**, using the repo skill each phase names.
- Copy the house style of each folder. Read the existing neighbours before you write anything new.

## Phase 1: Read, and bring the docs in line
- `docs/lessons-learned.md`: apply the lessons that fit, above all those of journeys 19 to 30.
- The plan these slices come from: `docs/offices-prompts/README.md`. Earlier slices of it are on `main`; read
  what they built before you add to it, and build on it rather than again.
- "Contracts the features share" in `docs/detailed-designs/README.md` (its Offices paragraph and the open
  questions at its end), and `docs/mocks/README.md` (its Offices cast, the departures for Offices, and open
  questions 16 to 20).
- The ADRs in `docs/adr/` for the areas this touches, the offices ADR written by journey 31 among them.
- If the mock, the requirement and the design disagree anywhere in this scope, the mock is right: bring the
  others in line first (use `engineering-requirements` and `writing-software-design-documents`; re-render
  changed diagrams with `python .claude/skills/writing-software-design-documents/scripts/render_puml.py
  docs/detailed-designs`). If a state this slice must build has no mock, draw it first with
  `writing-html-mocks`, then `extracting-design-systems` if it adds a component.
- The requirements: L2-062 (for what the dialog sends), L2-063 and L2-064 in `docs/specs/L2.md`.
- The detailed design: `docs/detailed-designs/offices/add-office/README.md`, and the `GetOfficeQuery` and
  `Pending` parts of `show-office-weather-and-closures`, with their diagrams.
- The mocks, for what is sent and answered: `docs/mocks/dialogs/add-office/` (all seven) and
  `docs/mocks/pages/offices/just-added.html`.
- The existing code: `backend/src/Mondino.Application/Cities/`, `Joining/PinCities.cs`,
  `Teammates/NameNormaliser.cs`, `Teammates/TeamScopeBehaviour.cs`, `Mondino.Api/RateLimiting/`, and
  `ErrorCodes`.

## Phase 2: Incremental implementation (`implementing-incrementally`, test-first)
- Invoke the `implementing-incrementally` skill, and `angular-developer` for Angular code.
- Plan thin vertical slices, for example:
  1. `ICityDirectory.SearchAll(text, max)` on `BundledCityDirectory` (accents and case ignored, name, region or
     country name, largest first), `SearchOfficeCitiesQuery` and `OfficeCityDto` (with `HolidayCalendar`,
     "Italy · Bologna"), the `office-city-search` rate limit policy (30 a minute per teammate, 429
     `rate_limited`). Acceptance through the API: "Italy" offers Bologna among at most five, "Lisbon" none, 401
     and 404 as for any team read, the 31st search in a minute refused (advance `FakeTimeProvider`).
  2. `Team.AddOffice` and `Team.MaxOffices` (50), `OfficeLimitException`, `AddOfficeCommand` and its handler,
     `office_city_unknown` and `office_limit_reached`. Acceptance through the API, one case per row of L2-063
     criterion 3 (a direct domain test of `Office` and `OfficeHours` too): unknown city, name over 60, empty or
     over-long address, desks outside 1 to 9,999, a time outside the lists, a closing time not after the
     opening time, each 400 with a `code` and nothing stored; a missing name named after the city; control
     characters removed and spaces trimmed; a position, time zone, calendar, HQ mark or teammates in the body
     ignored; any teammate allowed; the 51st office refused with 409 and nothing stored.
  3. The answer: 201 with the `OfficeDto`, `ForecastState` `Pending` and its closures, without waiting on the
     weather source; `GetOfficeQuery` by id with its forecast (404 for another team's office).
  4. Privacy: a log, metric or span of these requests carries no street address, office name or search text
     (L2-064 criterion 5), proven as journey 30 proves the allow-list.
  5. `@mondino/api`'s `OfficeCity`, `NewOffice` and `HttpOfficesApi.searchCities`, `addOffice` and `getOffice`,
     with their unit tests.
- For each slice:
  - Write the Given-When-Then criteria, from the acceptance criteria in `docs/specs/L2.md`.
  - Write the acceptance test: backend through the API (`backend/tests/Mondino.Tests/Offices/`), frontend in
    Playwright with page objects (`frontend/e2e/specs/`, `frontend/e2e/pages/`), each with its
    `// Traces to:` header.
  - Run it and show that it fails for the expected reason.
  - Implement the minimum that makes it pass, and refactor while the tests are green.
  - Run the regression checks (`node tools/verify/verify.mjs`), then commit the slice.
- When all slices are green, keep the requirement, design, mock, tests and code aligned with what was built.

## Phase 3: Lessons and progress
- Add this journey's entry to `docs/lessons-learned.md`, in the house style: what slowed it, new lessons, and
  how each earlier lesson it applied worked.
- Set journey 36 to 100 in the **% complete** column of `docs/journeys.md` (and in
  `docs/detailed-journeys.md` if it exists), and recompute the total as the effort-weighted mean.

## Done means
- Any teammate can search for a city and add an office through the API; the API refuses what L2-063 says,
  with a `code`, and stores nothing then.
- No outside source and no telemetry learns an office's street address, its name or a search's text.
- All the new and existing tests pass: `node tools/verify/verify.mjs` is green, and CI is green and under
  5 minutes (CI runs only this slice's one critical acceptance path, not every spec).
- The initial bundle has not grown; the Offices code is in its own lazy chunk.
- The requirement, detailed design, mocks, design system, tests and code agree.
- The work is on a branch from `main` with a PR to `main` that fills in `.github/PULL_REQUEST_TEMPLATE.md`,
  one commit per slice with an imperative subject. Fetch and rebase onto `main` first, because another
  session may have pushed to it.
- Only then end the run, with a short summary of what was built, the decisions made along the way, and
  anything deferred.
