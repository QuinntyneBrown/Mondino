# Offices: the implementation plan

Offices (L1-019, L2-058 to L2-065) has its requirements in [`docs/specs/`](../specs/), its mocks in
[`docs/mocks/`](../mocks/) (`pages/offices`, `dialogs/add-office`, `notifications/office-added`) and four
detailed designs in [`docs/detailed-designs/offices/`](../detailed-designs/offices/). This folder plans how it
is built: eight thin, vertical slices, each one journey of [`journeys.md`](../journeys.md) with a ready-to-run
prompt. Run them in order, one per branch and PR; each starts from `main` with the slices before it merged.

Each prompt follows `AGENTS.md`: the docs are brought in line first, then the slice is built test-first with
`implementing-incrementally` (Given-When-Then, a failing acceptance test, the minimum to pass, the regression
checks, a commit), then its lessons and progress are recorded.

## Why these slices

- **The docs first.** `docs/mocks/README.md` (open question 16) says `AGENTS.md` must be brought in line and an
  ADR written before any code, and the designs leave four things `<TO SUPPLY>`. Slice 1 does that, and adds the
  design-system pages Offices needs, so every later slice reads docs that agree.
- **A walking skeleton next.** Slice 2 builds the whole read path, database to screen, with the card's first
  column only. Every later slice adds to a screen that already works.
- **One column of the card per slice.** Time and status (pure browser rules, lowest risk), then weather (a new
  call to an outside source, shared with the pins), then closures (the calendars, and a city's own holidays).
- **Adding an office contract-first.** The API (validation, the 50-office limit, the rate-limited city search,
  privacy) is proven through the API in slice 6 before the dialog is built on it in slice 7, so the page never
  shows an "Add office" that does nothing.
- **Proof last.** Slice 8 proves every width, the keyboard, dark contrast and privacy across all of Offices, and
  writes the sweeps a person runs.

## The slices

| # | Slice | Prompt | Requirements | Effort (days) | Depends on |
|---|---|---|---|---|---|
| 31 | Settle the offices docs before any code | [31](31-settle-the-offices-docs-prompt.md) | L2-058 to L2-065 (docs only) | 3 | journeys 1 to 30 |
| 32 | View offices: the screen, the read and the card's who and where | [32](32-view-offices-prompt.md) | L2-058, L2-063 (1), L2-038 (1, 5) | 5 | 31 |
| 33 | Show an office's time and whether it is open | [33](33-show-office-time-and-status-prompt.md) | L2-059 | 3 | 32 |
| 34 | Show an office's weather and the days ahead | [34](34-show-office-weather-prompt.md) | L2-060 (1–5, 7), L2-064 (1) | 5 | 33 |
| 35 | Show an office's closures and local events | [35](35-show-office-closures-prompt.md) | L2-061, L2-064 (2), L2-059 (4) | 4 | 34 |
| 36 | Add an office in the API | [36](36-add-office-in-the-api-prompt.md) | L2-063, L2-064 (3, 5), L2-060 (6) | 4 | 35 |
| 37 | Add an office: the dialog, the toast and the new card | [37](37-add-office-prompt.md) | L2-062, L2-058 (1, 7), L2-060 (6), L2-063 (6) | 5 | 36 |
| 38 | Offices at every width, by keyboard, and private | [38](38-offices-at-every-width-prompt.md) | L2-065, L2-064 (4, 6) | 1 | 37 |
| | **Total** | | | **30** | |

Every acceptance criterion of L2-058 to L2-065 is proven by at least one slice.

## Decisions the plan leaves to slice 1

Slice 1 writes the offices ADR, which decides: where an office's city comes from (the bundled directory,
`ICityDirectory.SearchAll`); how a city's own holidays are found (Milan's Sant’Ambrogio), given that
`IHolidayCalendar` takes a country only; how one weather call serves a pin and an office in one city (L2-060
criterion 7); how the seed and the e2e fixtures give the offices their teammates when nothing in the product
sets `Teammate.OfficeId`; and whether an open Offices screen refreshes with the shell's clock.

## Not in this plan

Nothing is built for these until each is designed (L2-058, L2-062, `docs/mocks/README.md` open questions 16 to
20): how a teammate says which office they work from; making an office the HQ; changing or removing an office;
what an office shows once a teammate who worked there leaves; what "Add an office" shows when the city search
is down or the team holds 50 offices. **Mondino Admin** (`pages/admin-*` and its dialogs) has no requirement and
works against `AGENTS.md` (open question 17); it is not part of this plan.
