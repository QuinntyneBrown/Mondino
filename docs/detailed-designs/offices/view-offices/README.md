# View offices

## Overview

Mondino is where a team spread around the world sees each other. Each teammate appears on a
globe as a pin at their city. A team may also work from offices, and this feature is the screen
that shows them: Offices (`/offices`), the fifth tab in the header after Globe and Team.

- **office** — a place a team works from, added by any teammate (`offices/add-office`): a name,
  a city, a street address, a number of desks and opening hours, Monday to Friday
- **HQ** — the office the team marks as its headquarters; "HQ" is shown beside its name
- **your office** — the office the viewer works from; "Your office" is shown beside its name
- **office card** — one office on the screen: who and where, its time, its sky
- **viewer** — teammate looking at the screen

Offices lists one card per office, in the order the offices were added. A card's first column
says who and where: the office's name with its badges, its street address, and the teammates who
work there as avatars, each a link that opens the Globe with that teammate's pin selected, with a
count of teammates and desks under them ("4 teammates · 40 desks"). Its second column is the
office's time and whether it is open (`offices/show-office-time-and-status`). Its third is the
office's weather, five days ahead and its closures and events
(`offices/show-office-weather-and-closures`). Above the cards the screen counts the offices and
the teammates who work from one ("3 offices · 9 teammates work from one · the rest are remote")
and offers "Add office".

A team with no office sees "No offices yet" and one way on, "Add your first office". While the
offices are read the screen draws three placeholder cards; when they cannot be read it says "The
offices didn’t load" and offers "Try again". The screen works from 320 px to the widest desktop:
one column per card under 992 px, three columns from 992 px.

An office is the team's own. Only a teammate of the team reads it (`offices/add-office` holds the
rule). A teammate on an office's card is given by name, initials and colour, and nothing more: no
postal code, no email and no position.

How a teammate says which office they work from, how an office becomes the HQ, and how an office
is changed or removed are not designed yet (L2-058). The backend gives "Your office", "HQ" and an
office's teammates; nothing in the web app sets them. Until those designs exist, the seed and the
tests set who works where, and the product does not (ADR 0032).

An open Offices screen stays true as the other teammate screens do: its store reads the offices
again every 15 minutes on the shell's clock while the tab is visible (ADR 0025, ADR 0032).

## Description

### Backend — `Mondino.Domain`

- **`Office`** — entity: `Id`, `TeamId`, `Name` (at most 60 characters), `StreetAddress` (at most
  120), `CityId` and `City`, `Desks` (1 to 9,999), `Hours` (`OfficeHours`), `IsHeadquarters` and
  `AddedAt`. `Hours` is worked out from two columns, `OpensAt` and `ClosesAt`: EF Core's
  in-memory provider, on which every backend test runs, cannot store a complex property, so
  `OfficeHours` is not mapped as one. Its city is a `City` row as a teammate's is; its address is never sent to an outside
  source (L2-064).
- **`Team`** — gains `Offices`, kept in the order they were added, and `AddOffice`
  (`offices/add-office`).
- **`Teammate`** — gains `OfficeId`, null for a teammate who works from no office, with a private
  setter and no method that sets it: how a teammate chooses their office is not designed yet
  (L2-058). `NorthwindSeed` and the backend's acceptance tests set it through EF Core's change
  tracker (`database.Teammates.Entry(teammate).Property(t => t.OfficeId).CurrentValue`), as data
  a future design would set (ADR 0032).

### Backend — `Mondino.Application`

- **`GetOfficesQuery`** — MediatR request carrying `TeamId`. `TeamScopeBehaviour` refuses it for
  anyone who is not a teammate of that team (401 or 404, L2-043).
- **`GetOfficesQueryHandler`** — loads the team's offices with their cities in the order they were
  added (then by id), and the teammates whose `OfficeId` names one of them, the viewer first and
  the rest in the order they joined, as the mock draws Milan's (Sofia, Luca, Giulia). It builds an `OfficeDto` for each,
  asks `OfficeConditionsReader` for each office's forecast and closures
  (`offices/show-office-weather-and-closures`), and returns an `OfficesDto`.
- **`OfficesDto`** — `Offices` (a list of `OfficeDto`) and `InOfficeCount`, the number of
  teammates who work from one of them.
- **`OfficeDto`** — `Id`, `Name`, `StreetAddress`, `City` (`CityName`, `Region`, `CountryCode`,
  `TimeZoneId`), `Desks`, `OpensAt` and `ClosesAt` (`"09:00"`), `IsHeadquarters`, `IsViewers`,
  `Teammates`, `Forecast`, `ForecastState` and `Closures`. Journey 32 builds every field up to
  `Teammates`; the forecast and the closures join it with journeys 34 and 35.
- **`OfficeTeammateDto`** — `TeammateId`, `Name`, `Initials` and `Colour`. It is the whole of
  what an office's card holds about a teammate (L2-058).

### Backend — `Mondino.Infrastructure`

- **`NorthwindSeed`** — adds Toronto and Rome to its cities, the cast's three offices in the order
  Toronto (the HQ), Milan and Rome, and the seven teammates who work from them (Ethan Clarke, Maya
  Singh, Olivia Tremblay and Daniel Okoro in Toronto; Giulia Romano in Milan; Marco Conti and
  Chiara De Luca in Rome), and sets the `OfficeId` of each, with Luca Ferri's in Milan. It adds
  only what is missing (ADR 0032). The seven join before the thirteen's newest five, and Giulia
  just after Luca, so the Join screen's avatars, the five newest, are still the mocks' own.

### Backend — `Mondino.Api`

- **`OfficesController`** — `GET /api/teams/{teamId}/offices` sends `GetOfficesQuery` and answers
  `OfficesDto`. It checks nothing itself.

### Frontend — `@mondino/api`

- **`Office`**, **`OfficeTeammate`**, **`Offices`** — the DTOs' shapes.
- **`OfficesApi`** and **`OFFICES_API`** — the contract and its token: `getOffices(teamId)`,
  `getOffice(teamId, officeId)`, `searchCities(teamId, text)` and `addOffice(teamId, office)`.
  **`HttpOfficesApi`** implements it; the offices route binds it, so its code stays out of the
  initial bundle. Journey 32 builds `getOffices` only; each other method joins the contract with
  the journey that first calls it.
- **`OfficeView`**, **`OfficeTeammateView`** — what a card draws, built by the page: an office's
  name, street address, "HQ" and "Your office", its teammates each with the address their
  avatar opens, and its count line.

### Frontend — `@mondino/domain`

- **`officesSummary(offices, inOfficeCount)`** (`offices/`) — "3 offices · 9 teammates work from
  one · the rest are remote", with "1 office" and "1 teammate" in the singular, or "No offices
  yet". With no teammate in an office it reads "3 offices · 0 teammates work from one · the rest
  are remote"; the mocks draw no such team, and the sentence stays mechanical until one does.
- **`officeCount(name, teammates, desks)`** (`offices/`) — a card's count line: "4 teammates · 40
  desks", or "No one works from Bologna yet · 12 desks" for an office no one works from.

### Frontend — `@mondino/components`

- **`OfficeCard`** (`mo-office-card`, block `office`) — one card. It takes `office`, the
  `OfficeView` built by the page, and lays out its three columns; under 992 px they stack. Its
  avatars are links named for the teammate, each a 44 × 44 px target, the avatars overlapping
  by `--space-1`; `AvatarGroup` is decorative and hidden from assistive technology, so the card
  draws its own avatar links. It renders `OfficeStatus`, `WeatherNow`, `Forecast` and the closures'
  `details` element, and injects nothing.
- **`EmptyState`** — reused for "Add the places your team works from". It gains the `office` tone,
  which draws a building, and `align="left"` (`empty--left`), which sets it under the screen's own
  heading.
- **`OfficePlaceholder`** (`mo-office-placeholder`) — a card's frame and grid with a `Skeleton` in
  each column, decorative and hidden from assistive technology; Offices draws three while it
  loads.
- **`AppHeader`** — under 576 px the header has the teammate screens' four tabs, so its tabs take
  a second row of their own across its width; from 576 to 640 px its gaps tighten to 12 px
  (`docs/mocks/README.md`).

### Frontend — `mondino`

- **`OfficesPage`** (`mo-offices-page`) — the screen, loaded by `loadComponent` under `TeamShell`
  at `offices`. It reads `OfficesStore`, builds an `OfficeView` for each office from the shared
  `CLOCK`, the viewer's settings (`SETTINGS_STORE`) and the viewer's pin (`TeamStore`), and
  renders the heading, the summary, "Add office" and one `OfficeCard` each. An avatar's link is
  `/globe?teammate={teammateId}`; the Globe selects that teammate's pin, and takes an id that is
  no pin of the team out of the address (ADR 0032).
- **`OfficesStore`** — provided by `OfficesPage`, so its state goes when the teammate leaves the
  screen. Its `state` is `Loading`, `Ready` or `Failed`; `offices` is the list. `retry()` reads
  again; an open read is cancelled when the page is destroyed. An effect on the shell's
  `CLOCK.minute` refreshes the offices when 15 minutes or more have passed since the last good
  read and none is pending, as `TeamStore` does; a failed refresh keeps what the screen shows,
  shows no banner, and is tried again at the next minute (ADR 0025, ADR 0032).
- **`TeamShell`** — gains the "Offices" tab in the header's `[nav]` slot, between Team and
  Moments (`platform/adapt-to-every-width`).
- **`app.routes.ts`** — `offices` joins the shell's children with the title "Offices · Mondino",
  and joins the addresses that show `InviteNeededPage` to someone on no team.

The number of offices is bounded (50, `offices/add-office`), so the screen holds every card and
needs no window.

### End to end — `frontend/e2e/fixtures/`

- **`offices.ts`** — new: answers `GET /api/teams/{teamId}/offices` and `GET .../offices/{officeId}`
  with the cast's offices (Toronto, Milan and Rome, `docs/mocks/README.md`), their nine teammates
  by id, name, initials and colour only, Sofia's and Luca's ids those of `pins.ts`, and the
  states the specs set (none, failing, a forecast unavailable or pending). `pins.ts` keeps the
  thirteen, so the other screens' specs are unchanged (ADR 0032).

## Requirements

The feature realises the following level-2 (L2) requirements. Each L2 requirement refines a
level-1 (L1) requirement, cited by identifier.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| `L2-058` | `L1-019` | Offices (`/offices`) lists the team's offices, one card each, in the order they were added. A card says who and where (the office's name, "HQ" or "Your office" where it is one, its street address, the teammates who work there and its desks), the office's time (L2-059), its sky (L2-060) and its closures and events (L2-061). Above the cards, the screen counts the offices and the teammates who work from one, and offers "Add office" (L2-062). The cast's offices: Toronto (the HQ, 200 Wellington St W, Floor 9, Toronto, ON M5V 3C7; Ethan, Maya, Olivia and Daniel; 40 desks), Milan (the viewer's, Via Tortona 31, 20144 Milano MI; Sofia, Luca and Giulia; 16 desks) and Rome (Via del Corso 184, 00187 Roma RM; Marco and Chiara; 10 desks). |
| `L2-065` | `L1-019` | Offices works from the narrowest phone to the widest desktop as the mocks draw it, and by keyboard and by touch (L2-037, L2-039). |

## Diagrams

### System context

A teammate sees the team's offices in Mondino. Mondino reads each office's weather and calendars
from outside sources; it never shows the browser where they are.

![C4 system context for viewing offices](diagrams/c4-context.png)

### Containers

The Mondino web app reads the offices from the Mondino API, which reads them from the Mondino
database and their weather and closures from outside sources.

![C4 container view for viewing offices](diagrams/c4-container.png)

### Components

`OfficesPage` reads `OfficesStore`, which calls `HttpOfficesApi`. In the API, `OfficesController`
sends `GetOfficesQuery`; `TeamScopeBehaviour` checks the team, and `GetOfficesQueryHandler`
reads the offices and asks `OfficeConditionsReader` for each one's sky and closures.

![C4 component view for viewing offices](diagrams/c4-component.png)

### Class structure

`Team` holds its `Office` entities; a `Teammate` names the office it works from. The handler
turns them into `OfficeDto`, which the web app reads as `Office` and the page turns into the
`OfficeView` that `OfficeCard` renders.

![Class diagram for viewing offices](diagrams/class-structure.png)

### Behaviour — open Offices

The page shows its placeholder cards and announces "Loading offices…" (L2-058). The store reads
the offices; the handler answers them in the order they were added, each with its teammates by
name, initials and colour only. The page shows the summary and a card for each, the empty state
for none, or the error state when the read fails.

![Sequence diagram for opening Offices](diagrams/sequence-open-offices.png)
