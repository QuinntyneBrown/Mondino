# Show an office's time and whether it is open

## Overview

Mondino is where a team spread around the world sees each other. A team may work from offices
(`offices/view-offices`). This feature gives each office's card its time: the office's local
time, its day and date, how far ahead or behind it is of the viewer, its opening hours, and
whether its doors are open now.

- **office's local time** — the time now in the office's time zone, worked out in the browser,
  as a teammate's local time is (`time/show-local-time-and-status`)
- **offset** — how far ahead or behind the office is of the viewer ("5h behind you", "same time
  as you"), as a teammate's is (`time/show-offset-and-overlap`)
- **opening hours** — the hour the office opens and the hour it closes, the same Monday to
  Friday ("09:00–17:30 weekdays")
- **office status** — whether the doors are open now, in the office's own time: "Open", "Closing
  soon" in its last hour, "Closed" outside its hours or on a weekend, "Closed today" on a holiday
  from its calendar
- **viewer** — teammate looking at the screen

An office status is not a teammate's status. A teammate's status says where they are in their
day ("Working hours", "Probably asleep"); an office's says whether its doors are open. Both are
rules of time, so both live in `domain`'s `time/` and are worked out from one injected clock,
never from `new Date()` in a component.

The backend does not send a time. It sends the office's time zone, its opening and closing hours
and its closures (`offices/show-office-weather-and-closures`), and the browser works out the
rest each minute from the shared `CLOCK`. When the clock passes 17:30 in Toronto, Toronto's card
changes from "Closing soon" to "Closed" with no reload and no timer of its own.

## Description

### Backend — `Mondino.Domain`

- **`OfficeHours`** — value object: `OpensAt` and `ClosesAt` (`TimeOnly`). `OpensAt` is one of
  07:00 to 10:00 and `ClosesAt` one of 16:00 to 20:00, each on the half hour; `ClosesAt` is after
  `OpensAt`. Its constructor refuses anything else (`offices/add-office`).

### Backend — `Mondino.Application`

- **`OfficeDto`** (`offices/view-offices`) carries `City.TimeZoneId`, `OpensAt` and `ClosesAt` as
  `"HH:mm"`, and `Closures`, each an `OfficeClosureDto` with its `Kind` and its `Date` in the
  office's own place (`offices/show-office-weather-and-closures`). It carries no local time and no
  status. `Closures` joins the contract with this feature and is answered empty until the
  calendars fill it (journey 35); the e2e fixtures carry a holiday to prove "Closed today".

### Frontend — `@mondino/api`

- **`Office`** gains `closures`, each an **`OfficeClosure`**: its `kind` (`holiday` or
  `local-event`), `title`, `detail` and `date` (`"2025-12-08"`, the office's own).
- **`OfficeView`** gains `time` ("10:05"), `day` ("Monday 27 Oct · 5h behind you"), `status`
  (`OfficeStatus`) and `hours` ("09:00–17:30 weekdays").
- **`OfficeStatus`** — the type: `open`, `closing-soon`, `closed` or `closed-today`. It lives in
  `api` so the card, which takes types from `api` only, can name it.

### Frontend — `@mondino/domain`, `time/`

- **`localTime(now, timeZoneId)`**, **`formatTime(time, format)`**, **`formatDay(time)`** — the
  existing helpers, reused for an office's clock ("10:05", "10:05 am") and its day ("Monday 27
  Oct").
- **`offsetBetween(now, timeZoneId, viewerTimeZoneId)`** and **`formatOffset(offset, 'panel')`**
  — reused for "5h behind you" and "same time as you" (L2-016's words).
- **`officeStatus(hours, closures, timeZoneId, now)`** — new, in `time/office-status.ts`; `hours`
  is the office's `{ opensAt, closesAt }` as the backend gives them (`"09:00"`). It
  returns `OfficeStatus`: `closed-today` when a holiday falls on the office's own date today;
  `closed` on a Saturday or Sunday, before `opensAt` or from `closesAt`; `closing-soon` in the
  hour before `closesAt`; `open` otherwise. A local event closes nothing. The table of its cases
  is tested one row each.
- **`OFFICE_STATUS_NAMES`** — "Open", "Closing soon", "Closed", "Closed today".
- **`officeHoursLabel(hours, format)`** — "09:00–17:30 weekdays", or "9:00 am–5:30 pm weekdays"
  on a 12-hour clock.

### Frontend — `@mondino/components`

- **`OfficeStatus`** (`mo-office-status`, block `office-status`) — the status in words with a dot
  before it; the modifier (`--open`, `--closing`) colours the dot only. "Closing soon" has a ring
  around its dot, so it is told from "Open" by more than colour (L2-041).
- **`OfficeCard`** — its second column renders the clock (`office__clock`, tabular figures), the
  day and offset (`office__day`), and the hours line (`office__hours`): `OfficeStatus`, then the
  hours. The mocks draw it in `pages/offices/default`, `after-hours`, `closed-today` and
  `fahrenheit-12-hour`.

### Frontend — `mondino`

- **`OfficesPage`** builds each `OfficeView`'s `time`, `day`, `offset`, `status` and `hours` in a
  `computed` that reads `CLOCK.minute`, the viewer's time zone (`TeamStore`) and clock format
  (`SETTINGS_STORE`). One clock ticks every office; the page starts no timer (L2-047).

## Requirements

The feature realises the following level-2 (L2) requirements. Each L2 requirement refines a
level-1 (L1) requirement, cited by identifier.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| `L2-059` | `L1-019` | An office's card gives its local time, worked out in the browser from the office's time zone and the one shared clock (the same rules as a teammate's local time, L2-014, in the viewer's clock format, L2-033), its day and date, how far ahead or behind it is of the viewer (as L2-016), and whether its doors are open now, in its own time: "Open", "Closing soon" in its last hour, "Closed" outside its hours or on a weekend, and "Closed today" on a holiday from its calendar (L2-061). An office's hours are the same Monday to Friday. |

## Diagrams

### System context

A teammate reads each office's time and whether it is open in Mondino. No outside source is
involved: the time is worked out in the browser.

![C4 system context for showing an office's time and status](diagrams/c4-context.png)

### Containers

The Mondino API gives each office's time zone, hours and closures; the Mondino web app works out
the time and status from its own clock.

![C4 container view for showing an office's time and status](diagrams/c4-container.png)

### Components

`OfficesPage` reads `CLOCK.minute` and the offices from `OfficesStore`, and asks `domain`'s
`time/` for each office's time, offset and status; `OfficeCard` renders them with
`OfficeStatus`.

![C4 component view for showing an office's time and status](diagrams/c4-component.png)

### Class structure

`officeStatus` takes an office's `OfficeHours`, its closures and its time zone, and returns one
of four `OfficeStatus` values; `OfficeStatus` the component names it in words.

![Class diagram for showing an office's time and status](diagrams/class-structure.png)

### Behaviour — the clock moves an office from open to closed

Each minute the page recomputes every office's view from the same clock (L2-059). At 16:30 in
Toronto its status becomes "Closing soon", at 17:30 "Closed"; on a holiday it reads "Closed
today" at every hour.

![Sequence diagram for an office's status following the clock](diagrams/sequence-follow-the-clock.png)
