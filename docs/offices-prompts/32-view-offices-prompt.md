# Feature: View offices

## Goal

A teammate opens Offices (`/offices`), the tab between Team and Moments, and sees the team's offices in the
order they were added: one card each, saying who and where. The card's first column gives the office's name
with "HQ" or "Your office" beside it, its street address after a pin icon, and the teammates who work there as
avatar links that open the Globe with their pin selected, with "4 teammates · 40 desks" under them (or "No one
works from Bologna yet · 12 desks"). Above the cards: "Offices", "3 offices · 9 teammates work from one · the
rest are remote" and "Add office". The screen has its loading, empty and error states.

This is the walking skeleton of Offices, end to end: the `Office` entity and its migration, the read through
the API, the route, the store and the card. The card's second column (time and status, journey 33) and third
column (weather and forecast, journey 34; closures, journey 35) are not built here, but the card's grid is
built so they slot in. "Add office" and "Add your first office" are not rendered until journey 37 builds the
dialog they open: a control that does nothing is not built.

Today there is no office anywhere in `backend/src` or `frontend/projects`; the header's tabs are in
`frontend/projects/mondino/src/app/team/team-shell.ts`.

Journey 32 of `docs/journeys.md`, slice 2 of the offices plan (`docs/offices-prompts/README.md`).
Requirements: L2-058 (criteria 1 to 10, except the "Add office" control), L2-063 criterion 1, L2-038 criteria 1 and 5 for Offices (`docs/specs/L2.md`).

Builds on: journey 31 (the offices ADR, the filled designs and the design-system pages), and journeys 14, 16, 25, 27
and 28 (the panel an avatar opens, the shell's header, the refresh, the widths and accessibility).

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
- The requirements: L2-058, L2-063 criterion 1 and L2-038 in `docs/specs/L2.md`.
- The detailed design: `docs/detailed-designs/offices/view-offices/README.md` and its diagrams.
- The mocks: `docs/mocks/pages/offices/default.html`, `loading.html`, `empty.html` and `error.html`; the
  header's Offices tab on every screen of a team (and its second row of tabs under 576 px).
- The design system: `office.html` (journey 31), `avatar.html`, `empty-state.html`, `skeleton.html`,
  `app-header.html`, `card.html`.

## Phase 2: Incremental implementation (`implementing-incrementally`, test-first)
- Invoke the `implementing-incrementally` skill, and `angular-developer` for Angular code.
- Plan thin vertical slices, for example:
  1. Backend: `Office` (every field of the design, `OfficeHours` included, so one migration holds the table),
     `Team.Offices`, `Teammate.OfficeId` with no public setter, the EF configuration and the migration;
     `GetOfficesQuery`, its handler, `OfficesDto`, `OfficeDto` (who and where: id, name, street address,
     city, desks, `IsHeadquarters`, `IsViewers`, `Teammates`) and `OfficeTeammateDto`; `OfficesController`'s
     `GET /api/teams/{teamId}/offices`. Acceptance through the API: the cast's three offices in order, with
     their teammates as name, initials and colour only (L2-058 criterion 10); 401 with no session and 404 for
     another team (L2-063 criterion 1).
  2. `NorthwindSeed` gains the three offices as the offices ADR says, idempotently.
  3. Frontend contract: `Office`, `OfficeTeammate`, `Offices`, `OfficesApi` and `OFFICES_API` in `@mondino/api`;
     `HttpOfficesApi`, bound by the offices route so it stays out of the initial bundle; e2e fixtures
     answering the cast's offices (`frontend/e2e/fixtures/offices.ts`) and an `OfficesPage` page object.
  4. `OfficesPage` at `offices` under `TeamShell` (`loadComponent`, title "Offices · Mondino"), the
     "Offices" tab with `aria-current="page"` between Team and Moments, and `/offices` among the addresses
     that show `InviteNeededPage` to someone on no team (L2-038 criterion 5).
  5. `OfficesStore` (provided by the page; `Loading`, `Ready`, `Failed`; `retry()`; the open read cancelled on
     destroy) and `officesSummary` in `domain`'s `offices/` (unit-tested: "1 office", "1 teammate", "No
     offices yet").
  6. `OfficeCard` (`mo-office-card`, block `office`) with its first column: name, the "HQ" and "Your office"
     badges in words, the address after an `aria-hidden` pin icon, the avatar links
     (`/globe?teammate={teammateId}`, 44 × 44 px, overlapping), and the count line; each card a region named
     by the office's name.
  7. Loading (three placeholder cards, "Loading offices…" announced politely), empty ("No offices yet", "Add
     the places your team works from" and its sentence) and error ("The offices didn’t load", "Try again"
     reads again; the header stays).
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
- Journey 16 asks each screen to prove "Invite teammate" in its header opens the invite dialog; prove it on
  Offices too.
- The offices ADR says whether Offices refreshes with the shell's clock (ADR 0025); if it does, build it here.
- Set journey 32 to 100 in the **% complete** column of `docs/journeys.md` (and in
  `docs/detailed-journeys.md` if it exists), and recompute the total as the effort-weighted mean.

## Done means
- The four Offices mocks named above are what the screen shows, minus the card's second and third columns
  and "Add office", which later journeys add.
- `GET /api/teams/{teamId}/offices` answers only a teammate of the team, and a teammate on a card is a name,
  initials and colour.
- All the new and existing tests pass: `node tools/verify/verify.mjs` is green, and CI is green and under
  5 minutes (CI runs only this slice's one critical acceptance path, not every spec).
- The initial bundle has not grown; the Offices code is in its own lazy chunk.
- The requirement, detailed design, mocks, design system, tests and code agree.
- The work is on a branch from `main` with a PR to `main` that fills in `.github/PULL_REQUEST_TEMPLATE.md`,
  one commit per slice with an imperative subject. Fetch and rebase onto `main` first, because another
  session may have pushed to it.
- Only then end the run, with a short summary of what was built, the decisions made along the way, and
  anything deferred.
