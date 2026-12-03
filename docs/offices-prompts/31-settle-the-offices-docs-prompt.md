# Feature: Settle the offices docs before any code

## Goal

Offices has its requirements (L1-019, L2-058 to L2-065), its mocks and its four detailed designs, but the repo
says it is not ready to build: `AGENTS.md` still describes "four screens" and has no word for an office, the
offices ADR is not written, the designs leave four things `<TO SUPPLY>`, and `docs/design-system/` has no page
for the pieces Offices adds. This journey settles all of that, so the code journeys 32 to 38 start from docs
that agree. It changes docs only: no product code, no tests (`AGENTS.md`: mocks, designs, the design system
and docs are exempt).

Journey 31 of `docs/journeys.md`, slice 1 of the offices plan (`docs/offices-prompts/README.md`).
Requirements it prepares: L2-058 to L2-065 (`docs/specs/L2.md`), refining L1-019 (`docs/specs/L1.md`).

Builds on: journeys 1 to 30 (all on `main`).

## Finish the whole feature in one run. Do not stop. (CRITICAL)

- You are authorised to take this feature all the way: aligning the instructions, the ADR, the designs and the design system, progress tracking, green tests and a PR. Go through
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

## Phase 1: Read
- `docs/lessons-learned.md`: apply the lessons that fit; journeys 19, 22, 26 and 29 each began by filling a
  design's `<TO SUPPLY>`s before code.
- `docs/specs/L1.md` (L1-019) and `docs/specs/L2.md` (L2-038 and L2-049, which name Offices, and L2-058 to
  L2-065), with every acceptance criterion.
- `docs/detailed-designs/offices/` (`view-offices`, `show-office-time-and-status`,
  `show-office-weather-and-closures`, `add-office`) and their diagrams, and the Offices paragraph and open
  questions of `docs/detailed-designs/README.md`.
- The mocks: `docs/mocks/pages/offices/` (default, after-hours, closures-open, empty, error,
  fahrenheit-12-hour, just-added, loading, weather-unavailable), `docs/mocks/dialogs/add-office/` (default,
  choosing-city, no-match, city-chosen, invalid, busy, failed) and `docs/mocks/notifications/office-added/`,
  with `docs/mocks/manifest.json` and `docs/mocks/README.md` (the Offices cast, the departures for Offices and
  open questions 16 to 20).
- `docs/adr/0006-postal-code-source.md`, `0015-weather-source.md`, `0019-moment-calendars.md`,
  `0025-the-refresh-rides-the-shells-clock.md`, `0026-one-breaker-for-every-outside-source.md`,
  `0030-fast-to-load-and-light-all-day.md` and `0031-telemetry-from-an-allow-list.md`.
- The code the designs lean on: `backend/src/Mondino.Application/Cities/ICityDirectory.cs` and
  `KnownCity.cs`, `Mondino.Application/Moments/ICalendars.cs` and `MomentFinder.cs`,
  `Mondino.Application/Teams/IWeatherSource.cs` (`WeatherPlaces`),
  `Mondino.Infrastructure/WeatherSource/`, `Mondino.Infrastructure/Persistence/Seeds/NorthwindSeed.cs`, and
  `frontend/e2e/fixtures/`.

## Phase 2: Bring `AGENTS.md` in line with L1-019 (open question 16)
- Purpose and Direction: Offices becomes one of the screens ("Offices: the places the team works from, each
  with its own clock, opening hours, local holidays and a five-day forecast"), and the count of screens is
  corrected. Do not invent the L0 mission; it stays unwritten.
- The words paragraph gains office, HQ, desks, opening hours, office status, forecast, closure and local event.
- Keep "no admins or roles" as it stands; say that any teammate may add an office, and that Mondino Admin is
  not built (open question 17).
- `CLAUDE.md` holds nothing of its own; leave it.

## Phase 3: The offices ADR (next free number in `docs/adr/`, from 0032)
- One ADR, in the house style of its neighbours, that decides, with the reason for each:
  1. **Where an office's city comes from.** `ICityDirectory.SearchAll` over the bundled directory of every
     supported country (ADR 0006); no outside source, so L2-064 criterion 3 holds trivially. Say which
     countries an office can be in.
  2. **An office city's own holidays.** Milan's Sant’Ambrogio is Milan's alone (L2-061 criterion 1), and
     `IHolidayCalendar.HolidaysInAsync` takes a country only. Decide between giving it a region (`KnownCity`
     already holds one; OpenHolidays answers by subdivision) and holding a city's holidays in Mondino's own
     calendar (`Mondino.Infrastructure/Moments/calendar.json`). Choose the simplest that keeps the holiday
     calendar told only a country, a region and a year (L2-064 criterion 2), and say whether a teammate's
     moments change with it (they must not, unless a requirement says so).
  3. **One weather call for a pin and an office in one city** (L2-060 criterion 7). Decide whether one
     Open-Meteo request (current and daily, five days) serves both `IWeatherSource` and
     `IOfficeForecastSource`, cached once by the rounded position, or how two interfaces share one call; the
     cache's freshness (15 minutes) and its stale limit (3 hours), the shared breaker and the 5-second timeout.
  4. **How the seed and the e2e fixtures carry the offices' teammates.** The Offices cast has nine teammates
     who work from an office, seven of whom are not among the thirteen the other screens draw (open question
     19), and nothing in the product sets `Teammate.OfficeId`. Decide how `NorthwindSeed` and the fixtures set
     it with no public setter and no endpoint, and how an avatar of one of the seven behaves (the mocks open
     `globe/selected` as a stand-in).
  5. **Whether an open Offices screen refreshes** with the shell's clock (ADR 0025), and when a just-added
     office's pending forecast is filled (`OfficesStore.fill`, then the next refresh).
- Add the ADR to `docs/adr/README.md`.

## Phase 4: Fill the designs (`writing-software-design-documents`)
- Replace every `<TO SUPPLY>` under `docs/detailed-designs/offices/` and in `docs/detailed-designs/README.md`'s
  Offices paragraph with the ADR's answers and its number; where a "not designed yet" stays open, say so in
  the design's words, as now.
- Check each design's parts against the code that exists today (names such as `CLOCK`, `TeamStore`,
  `SETTINGS_STORE`, `Toaster`, `InviteDialogOpener`, `TeamScopeBehaviour`, `PinCities.HoldAsync`,
  `NameNormaliser`, `RateLimitPolicies`, `WeatherConditionMapper`, `whenLabel`, `offsetBetween`,
  `formatOffset`), and correct any that differ.
- Re-render the changed diagrams: `python .claude/skills/writing-software-design-documents/scripts/render_puml.py docs/detailed-designs`.
- If a requirement no longer matches the mocks or the ADR, correct it with `engineering-requirements` first.

## Phase 5: The design system (`extracting-design-systems`)
- Add a page to `docs/design-system/components/` for each piece Offices adds, extracted from the Offices mocks:
  `office` (the card, its three columns and their one-column form under 992 px, its badges, the overlapping
  avatar links and "No one works from Bologna yet"), `office-status` (the four statuses, the dot and the ring of
  "Closing soon"), `weather-now` (with its unavailable and pending forms), `forecast` (five days, one row at
  every width), the closures `details` list, and `city-search` (search input, listbox, no-match, chosen city
  with "Change"); and the form dialog width (`dialog__panel--form`, 528 px) on `dialog.html`.
- Each page in the house style of its neighbours: anatomy, variants, every state, responsive behaviour, light
  and dark, WCAG 2.2 AA (contrast checked), content rules, tokens and code. Add any token the mocks use that
  the design system lacks, and the pages to the index.

## Phase 6: Progress
- Add this journey's entry to `docs/lessons-learned.md`.
- Set journey 31 to 100 in the **% complete** column of `docs/journeys.md` (and in
  `docs/detailed-journeys.md` if it exists), and recompute the total as the effort-weighted mean.

## Done means
- `AGENTS.md` describes Offices as L1-019 does, and still has no admins or roles.
- The offices ADR decides the five questions above, and is listed in `docs/adr/README.md`.
- No `<TO SUPPLY>` is left under `docs/detailed-designs/offices/` or in the Offices paragraph of
  `docs/detailed-designs/README.md`; diagrams are re-rendered.
- `docs/design-system/` documents every piece Offices adds.
- Requirements, mocks, ADR, designs and design system agree. No product code changed, and
  `node tools/verify/verify.mjs` is still green.
- The work is on a branch from `main` with a PR to `main` that fills in `.github/PULL_REQUEST_TEMPLATE.md`
  ("Documentation, mock or design system only"), one commit per phase with an imperative subject. Fetch and
  rebase onto `main` first, because another session may have pushed to it.
- Only then end the run, with a short summary of the decisions made and anything deferred.
