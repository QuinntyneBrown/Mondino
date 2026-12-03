# Feature: Offices at every width, by keyboard, and private

## Goal

Offices and "Add an office" are proven to work from 320 px to the widest desktop, by keyboard and by touch,
in light and in dark, and to keep the team's data to the team. Under 992 px each card is one column (who and
where, then the time, then the sky); from 992 px three columns side by side, divided by hairlines. Nothing
scrolls sideways, the forecast keeps its five days in one row, a long name or address wraps, every avatar,
closures list and "Add office" is a 44 × 44 px target and reached by Tab in order with a visible focus ring,
reduced motion moves nothing, and every text meets 4.5:1 in dark. The browser calls only its own origin for
Offices and the dialog, and no pin is placed on the globe for an office.

Journeys 32 to 37 built each piece responsive and accessible from the start; this journey proves it, closes
what is left, writes the Offices sweeps, and brings the offices plan to its end.

Journey 38 of `docs/journeys.md`, slice 8 of the offices plan (`docs/offices-prompts/README.md`).
Requirements: L2-065 (criteria 1 to 7), L2-064 criteria 4 and 6 (`docs/specs/L2.md`).

Builds on: journeys 32 to 37 (all of Offices), and journeys 27, 28 and 29 (the widths, accessibility and the bundle).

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
- The requirements: L2-065 and L2-064 in `docs/specs/L2.md`, with L2-037, L2-039, L2-041, L2-042 and L2-047.
- The detailed designs under `docs/detailed-designs/offices/`, and
  `docs/detailed-designs/platform/adapt-to-every-width/` and `make-accessible/`.
- The mocks: every state of `docs/mocks/pages/offices/` and `docs/mocks/dialogs/add-office/`, at their widths,
  in light and in dark.
- ADRs 0027, 0029 and 0030; `frontend/e2e/sweeps/` and `frontend/e2e/support/` (`layout.ts`,
  `accessibility.ts`, `browser-record.ts`, `heap.ts`).

## Phase 2: Incremental implementation (`implementing-incrementally`, test-first)
- Invoke the `implementing-incrementally` skill, and `angular-developer` for Angular code.
- Plan thin vertical slices, for example:
  1. Playwright behaviour specs: one column under 992 px and three from 992 px; no sideways scroll from 320 px
     and five forecast days in one row; a long name and address wrapping; the 44 × 44 px targets on a phone
     with the avatars still overlapping (L2-065 criteria 1 to 4). Fix whatever they find.
  2. Keyboard: Tab reaches "Add office", each avatar and each closures list in order with a visible focus
     ring, and Enter or Space opens a list; reduced motion moves nothing (criteria 5 and 6).
  3. Privacy: every request Offices and the dialog make goes to the app's own origin (L2-064 criterion 4, with
     `browser-record.ts`); the Globe with the cast's offices places no pin for an office (criterion 6).
  4. Sweeps, written and kept current but **not run**: Offices and the add-office dialog in the accessibility,
     responsive and visual sweeps, and Offices in the steady-memory sweep (enter and leave), as the neighbours
     do. Do not run them or update baselines; say in the PR that a person should.
  5. The bundle: the initial bundle no larger than before journey 32; Offices and the dialog each in their own
     chunk.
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
- Make sure every journey of the offices plan (31 to 37) is at its true % in `docs/journeys.md`, and say in
  `docs/offices-prompts/README.md` that the plan is complete, with anything deferred.
- Set journey 38 to 100 in the **% complete** column of `docs/journeys.md` (and in
  `docs/detailed-journeys.md` if it exists), and recompute the total as the effort-weighted mean.

## Done means
- Offices and its dialog work at every width, by keyboard and by touch, in light and in dark, as the mocks
  draw them; the browser calls only its own origin; no office has a pin.
- All the new and existing tests pass: `node tools/verify/verify.mjs` is green, and CI is green and under
  5 minutes (CI runs only this slice's one critical acceptance path, not every spec).
- The initial bundle has not grown; the Offices code is in its own lazy chunk.
- The requirement, detailed design, mocks, design system, tests and code agree.
- The work is on a branch from `main` with a PR to `main` that fills in `.github/PULL_REQUEST_TEMPLATE.md`,
  one commit per slice with an imperative subject. Fetch and rebase onto `main` first, because another
  session may have pushed to it.
- Only then end the run, with a short summary of what was built, the decisions made along the way, and
  anything deferred.
