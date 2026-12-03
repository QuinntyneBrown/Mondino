# Add an office

## Overview

Mondino is where a team spread around the world sees each other. A team may work from offices
(`offices/view-offices`). This feature is how an office is added: "Add office" on Offices opens
the dialog "Add an office", and any teammate of the team may use it.

- **office** — a place a team works from: a city, a name, a number of desks, a street address and
  opening hours, Monday to Friday
- **city search** — the search, answered by the Mondino API from the cities Mondino holds itself
  (`ICityDirectory`, ADR 0006), that finds the office's city as the teammate types
- **office limit** — the most offices a team may hold, 50, so what a team stores stays bounded
- **teammate** — someone on the team; Mondino has no admin, owner or role, so every teammate may
  add an office

The city comes first, because it settles the rest: the office's time zone, its holiday calendar
and where its weather is read. The teammate types ("Italy"), and when typing stops the API offers
at most five cities, each with its region and country ("Bologna", "Emilia-Romagna, Italy"). A
chosen city reads "Bologna · Emilia-Romagna, Italy" with "Change", and under it "Time zone
Europe/Rome · holidays from Italy · Bologna"; Office name is filled in with the city's name if it
was empty. Then come Desks (12 to begin with), Street address, and the opening and closing times.

The dialog is a CDK Dialog: focus starts in City and stays in the dialog, and Escape, the close
button or "Cancel" returns focus to the button that opened it. Under 576 px it is a sheet from
the bottom. A form missing its city or address shows a summary, "Two things are missing", and an
error under each field, and sends nothing. While the office is saved the button reads "Adding
office…" and nothing in the dialog can be used. Once added, the dialog closes, the office's card
joins the end of the list with its weather on its way (`offices/show-office-weather-and-closures`),
and a toast says "Bologna added. Its forecast arrives in a moment." When the API refuses or cannot
be reached, the dialog keeps everything typed and says "We couldn’t add Bologna. Nothing was saved
— try again."

The API decides what is allowed. It refuses anyone who is not a teammate of the team, validates
every field whatever the dialog checked, settles the office's position, time zone and calendar
from the city alone, and ignores any other field a request carries. An office's name and address
are data, rendered as text wherever they appear.

What the dialog shows when the city search is down, and when the team already holds 50 offices,
is not designed yet (L2-062).

## Description

### Backend — `Mondino.Domain`

- **`Team.AddOffice(name, streetAddress, city, desks, hours, addedAt)`** — adds an `Office` at the
  end of `Offices` and returns it; with 50 offices already it throws `OfficeLimitException`
  (`Team.MaxOffices` = 50).
- **`Office`** — entity (`offices/view-offices`). Its constructor refuses an empty name or
  address, a name over 60 characters, an address over 120, and desks outside 1 to 9,999.
- **`OfficeHours`** — value object (`offices/show-office-time-and-status`); its constructor
  refuses a time outside the dialog's lists or a closing time not after the opening time.

### Backend — `Mondino.Application`

- **`ICityDirectory.SearchAll(text, max)`** — new on the existing interface: the cities of every
  supported country whose name, region or country name starts with the text, accents and case
  ignored, largest first, at most `max`. The directory is held by Mondino itself
  (`BundledCityDirectory`), so the search calls no outside source and needs no timeout, cache or
  breaker. An office can be in any of the thirteen supported countries (ADR 0006) and no other:
  "Lisbon" matches nothing (ADR 0032).
- **`SearchOfficeCitiesQuery`** and its handler — `TeamId` and `Text` (at most 60 characters);
  answers at most five `OfficeCityDto`: `CityId`, `Name`, `Region`, `CountryName`, `TimeZoneId`
  and `HolidayCalendar` ("Italy · Bologna"). `TeamScopeBehaviour` refuses anyone who is not a
  teammate of the team.
- **`AddOfficeCommand`** — `TeamId`, `CityId`, `Name` (optional), `StreetAddress`, `Desks`,
  `OpensAt` and `ClosesAt` (`"09:00"`). It has no field for a position, a time zone, a calendar, an
  HQ mark or teammates; the JSON binder ignores such fields (L2-063).
- **`AddOfficeCommandHandler`** — trims the name and the address and removes their control
  characters (`NameNormaliser`); names the office after its city when no name is given; finds the
  city with `ICityDirectory.Find(cityId)`, refusing an unknown one with `office_city_unknown`;
  holds it as a `City` row with `PinCities.HoldAsync`, as joining does; builds `OfficeHours` and
  calls `Team.AddOffice`, refusing with `validation_failed` (400) what the domain refuses and with
  `office_limit_reached` (409) at 50 offices; and saves. It answers the new `OfficeDto` with
  `ForecastState` `Pending` and its closures, so the answer does not wait on the weather source.
- **`ErrorCodes`** — gains `OfficeCityUnknown` (`office_city_unknown`) and `OfficeLimitReached`
  (`office_limit_reached`).

### Backend — `Mondino.Api`

- **`OfficesController`** — `POST /api/teams/{teamId}/office-city-searches` sends
  `SearchOfficeCitiesQuery` under the rate limit policy `office-city-search`;
  `POST /api/teams/{teamId}/offices` sends `AddOfficeCommand` and answers 201 with the
  `OfficeDto`. Both need a teammate session and the antiforgery token (L2-043).
- **`RateLimitPolicies.OfficeCitySearch`** — `office-city-search`, 30 a minute per teammate
  (`PerTeammate`), answered 429 `rate_limited` beyond it.

### Frontend — `@mondino/api`

- **`OfficeCity`** and **`NewOffice`** — the shapes of a search result and of the request.
- **`OfficesApi.searchCities(teamId, text)`** and **`OfficesApi.addOffice(teamId, office)`** — on
  `HttpOfficesApi` (`offices/view-offices`).

### Frontend — `@mondino/domain`

- **`OFFICE_OPENING_TIMES`** and **`OFFICE_CLOSING_TIMES`** (`offices/`) — 07:00 to 10:00 and 16:00
  to 20:00, the lists the mock gives.
- **`checkNewOffice(form)`** — the missing and invalid fields, in the order the summary lists them,
  with their messages ("Choose the office’s city from the list.", "Add the street address so
  teammates can find it."). The backend checks again; this is a convenience (L2-063).

### Frontend — `@mondino/components`

- **`CitySearch`** (`mo-city-search`, block `city-search`) — the City field: a search input with
  an icon, its list of cities (a listbox in the WAI-ARIA combobox pattern, moved through with the
  arrow keys and chosen with Enter, by click or by touch), the no-match message in a live region,
  and once chosen the `city-chosen` block with "Change". It takes `results`, `chosen`, `state` and
  `error`, and emits `query` and `choose`; it injects nothing. It is not Join's `CityField`
  ("Your city"), which searches one country and has no chosen block; the two share the combobox
  pattern, not a component.
- **`TextField`**, **`SelectField`**, **`Alert`** — reused for the other fields, the hours and the
  summary.

### Frontend — `mondino`

- **`AddOfficeDialog`** (`mo-add-office-dialog`) — the dialog. It holds the form, calls
  `checkNewOffice` on submit and moves focus to the summary, and asks `AddOfficeForm` to search
  and to add.
- **`AddOfficeForm`** — provided by the dialog: its `state` (`Editing`, `Adding`, `Failed`), the
  search's results, debounced 300 ms after typing stops on the injected clock, with the previous
  search cancelled. On success it calls `OfficesStore.added(office)`, which appends the card and
  calls `fill(officeId)` at once (ADR 0032), and `Toaster.show({ tone: 'success', strong: null,
  text: 'Bologna added. Its forecast arrives in a moment.' })`.
- **`AddOfficeDialogOpener`** — imports the dialog and the CDK Dialog dynamically on first use, as
  `InviteDialogOpener` does, so neither is in the initial bundle; it opens the dialog with
  `disableClose` while `Adding`.

## Requirements

The feature realises the following level-2 (L2) requirements. Each L2 requirement refines a
level-1 (L1) requirement, cited by identifier.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| `L2-062` | `L1-019` | "Add office" on Offices opens the dialog "Add an office". The city comes first: it is found by a search the backend answers, and it settles the office's time zone, its holiday calendar and where its weather is read. Then the office's name, its desks, its street address and its opening hours, Monday to Friday. Any teammate can add an office (L2-063). |
| `L2-063` | `L1-019` | The backend decides what is allowed. A team's offices are read and added only by its teammates, and any teammate may add one: there is no admin, owner or role. What a teammate types for an office is validated by the backend and treated as data. |

## Diagrams

### System context

A teammate adds an office in Mondino. Finding its city calls no outside source: Mondino holds the
cities itself.

![C4 system context for adding an office](diagrams/c4-context.png)

### Containers

The Mondino web app sends the city search and the new office to the Mondino API, which checks
them and stores the office in the Mondino database.

![C4 container view for adding an office](diagrams/c4-container.png)

### Components

`AddOfficeDialog` and `AddOfficeForm` call `HttpOfficesApi`. In the API, `OfficesController`
sends `SearchOfficeCitiesQuery` and `AddOfficeCommand` through `TeamScopeBehaviour`; the handlers
use `ICityDirectory` and `Team.AddOffice`.

![C4 component view for adding an office](diagrams/c4-component.png)

### Class structure

`AddOfficeCommandHandler` turns an `AddOfficeCommand` into an `Office` on its `Team`, through a
`KnownCity` and `OfficeHours`; the web app's `AddOfficeForm` builds the `NewOffice` it sends.

![Class diagram for adding an office](diagrams/class-structure.png)

### Behaviour — find the office's city

When typing stops, the form asks the API, which checks the teammate and the rate limit and
answers at most five cities from the directory (L2-062, L2-063); a search with none says so.

![Sequence diagram for finding an office's city](diagrams/sequence-search-city.png)

### Behaviour — add the office

The dialog checks the form and shows the summary for what is missing. A complete form is sent;
the API validates it again, refuses an unknown city, a bad field or a 51st office, and otherwise
stores the office and answers it with its forecast pending (L2-062, L2-063).

![Sequence diagram for adding an office](diagrams/sequence-add-office.png)
