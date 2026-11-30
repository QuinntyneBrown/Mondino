# Show an office's weather and closures

## Overview

Mondino is where a team spread around the world sees each other. A team may work from offices
(`offices/view-offices`). This feature gives each office's card its sky and its calendar: the
weather now, five days ahead, and the closures and local events coming up where the office is.

- **weather now** — the condition (one of the eight of `weather/show-weather`) and the
  temperature, with how it feels, the wind, the humidity, and sunrise and sunset in the office's
  own time
- **forecast** — five days: today and the next four, each with its condition, its high and its low
- **closure** — a holiday from the public holiday calendar of the office's place; it closes the
  office (`offices/show-office-time-and-status`)
- **local event** — something happening in the office's city that closes nothing (the Santa
  Claus Parade in Toronto)
- **forecast state** — `Available`, `Unavailable` when the weather source has nothing, or
  `Pending` for an office just added whose weather has not been fetched yet
- **viewer** — teammate looking at the screen

Closures and local events are moments of two of the four kinds (`moments/find-moments`): a
holiday and a local event. The card shows the next one ("Ognissanti · In 5 days") and, when
there are two or more, "3 upcoming closures and events", which opens the list in place.

The Mondino API is the only part of Mondino that calls an outside source. For an office it gives
the weather source the office city's position, rounded to two decimal places, and the holiday
calendar the country, the region and the year. The office's street address, its name, its team
and its teammates never leave the API (L2-064). An office in the same city as a teammate shares
the teammate's weather call. When a source fails, the card still shows the office's time and
status, and says the weather or forecast is unavailable.

## Description

### Backend — `Mondino.Domain`

- **`Weather`** — the existing value object: `TemperatureC`, `Condition`, `ObservedAt`.
- **`OfficeForecast`** — value object: `Now` (`Weather`), `FeelsLikeC`, `WindKmh`,
  `HumidityPercent`, `Sunrise` and `Sunset` (`TimeOnly`, the city's own time), and `Days`, five
  `ForecastDay` (`Date`, `Condition`, `HighC`, `LowC`).
- **`CalendarEntry`** and **`MomentKind`** — existing; a closure is an entry of kind `Holiday`, a
  local event of kind `LocalEvent`.

### Backend — `Mondino.Application`

- **`IOfficeForecastSource`** — interface over the weather source for an office:
  `GetForecastAsync(Position position, CancellationToken ct): Task<OfficeForecast?>`. It takes a
  position and nothing else, and returns `null` when it has nothing.
- **`OfficeConditionsReader`** — service used by `GetOfficesQueryHandler` and
  `GetOfficeQueryHandler`. For each distinct office city it asks `IOfficeForecastSource` once, by
  `WeatherPlaces.Of(latitude, longitude)`, in parallel; for each office it asks
  `IHolidayCalendar` for the holidays of the city's country and region and `IEventCalendar` for
  the local events near the city, from today in the office's place to 90 days ahead. It drops
  any entry before today, orders them by date, and maps each to an `OfficeClosureDto`.
  <TO SUPPLY> whether `IHolidayCalendar` gains a region (Milan's Sant’Ambrogio is Milan's alone)
  or Mondino's own calendar holds a city's own holidays.
- **`OfficeForecastDto`** — `Now` (`WeatherDto`), `FeelsLikeC`, `WindKmh`, `HumidityPercent`,
  `Sunrise` and `Sunset` (`"07:52"`), and `Days` (`Date`, `Condition` as the web app's word,
  `HighC`, `LowC`). Temperatures travel in °C only.
- **`ForecastState`** — `Available`, `Unavailable` or `Pending`. `OfficeDto.Forecast` is null
  unless the state is `Available`.
- **`OfficeClosureDto`** — `Kind` (`holiday` or `local-event`), `Title` (at most 80 characters),
  `Detail` (at most 160) and `Date` (`2025-11-01`, local to the office's place).
- **`GetOfficeQuery`** and **`GetOfficeQueryHandler`** — one office by id, with its forecast and
  closures; the web app reads it to fill in an office just added.

### Backend — `Mondino.Infrastructure`

- **`OpenMeteoForecastSource`** — typed `HttpClient` implementing `IOfficeForecastSource`. It
  asks Open-Meteo for the current temperature, apparent temperature, wind speed, relative
  humidity and weather code, and the daily maximum, minimum, weather code, sunrise and sunset
  for five days, in the city's time zone. It maps each weather code with
  `WeatherConditionMapper` (`weather/show-weather`). It sends the rounded position and nothing
  else (ADR 0015).
- **`CachedOfficeForecastSource`** — decorator: the answer is fresh for 15 minutes, keyed by the
  rounded position; while the source fails an answer up to 3 hours old is given. It shares the
  weather source's breaker and its 5-second timeout (ADR 0026), so offices and pins stop calling
  a failing source together.
- **The holiday and event calendars** — the existing implementations of `IHolidayCalendar`
  (OpenHolidays and Mondino's own) and `IEventCalendar` (ADR 0019), with their caches and
  breakers. A failing calendar gives its last cached entries, and never fails the read.

Whether one Open-Meteo request serves both a pin's current weather and an office's forecast is
an ADR still to write: <TO SUPPLY> ADR number.

### Frontend — `@mondino/api`

- **`OfficeForecast`**, **`ForecastDay`**, **`ForecastState`**, **`OfficeClosure`** — the DTOs'
  shapes.

### Frontend — `@mondino/domain`

- **`formatTemperature`** and **`weatherLabel`** (`weather/`) — reused; the unit is the viewer's.
- **`formatWind(kmh, unit)`** — "24 km/h", or "15 mph" when the viewer's unit is °F.
- **`nextClosure(closures, timeZoneId, now)`** and **`whenLabel`** (`moments/`) — the next closure
  and "Today", "Tomorrow", "In 5 days" or "23 Nov", with "today" in the office's place.

### Frontend — `@mondino/components`

- **`WeatherNow`** (`mo-weather-now`) — the condition's `WeatherIcon` (its night form at night),
  the temperature, "Feels 3°", the wind and the humidity, each named for assistive technology
  ("Wind", "Humidity"); for `Unavailable`, "Weather unavailable for Toronto."; for `Pending`,
  placeholders with "Weather for Bologna is on its way." given to assistive technology.
- **`Forecast`** (`mo-forecast`, block `forecast`) — an ordered list of five days, each with its
  day ("Today", "Tue"), its condition's icon named by its word, and its high and low read as "High
  9°" and "Low 4°"; for `Unavailable`, "No forecast for Toronto right now. We’ll try again on the
  hour."
- **`OfficeCard`** — its third column holds `WeatherNow`, sunrise and sunset (left out when
  unavailable) and `Forecast`; under the columns, the closures as a `details` element, "3
  upcoming closures and events", whose rows give each one's date, title and detail as text. The
  next closure sits in the second column with its kind's `Emblem`, the kind said in words to
  assistive technology.

### Frontend — `mondino`

- **`OfficesStore.fill(officeId)`** — reads one office with `getOffice` and puts its forecast in
  place, without a reload. It is called after an office is added (`offices/add-office`); a read
  that fails leaves the placeholders, and the next refresh fills them.

## Requirements

The feature realises the following level-2 (L2) requirements. Each L2 requirement refines a
level-1 (L1) requirement, cited by identifier.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| `L2-060` | `L1-019` | An office's card gives the weather in its city now (the condition as icon and word, L2-018, and the temperature in the viewer's unit, L2-019) with how it feels, the wind, the humidity, the time of sunrise and sunset in the office's own time, and five days ahead: today and the next four days, each with its condition, its high and its low. The weather is fetched by the backend for the office's city (L2-064) and cached as a teammate's is. |
| `L2-061` | `L1-019` | An office's closures and events are moments of two of the four kinds (L2-020): a holiday, from the public holiday calendar of the office's place, which closes the office, and a local event in its city. A card shows the next one, and, when there are two or more, a list of all of them from today to 90 days ahead that opens in place. |
| `L2-064` | `L1-019` | An office's weather and calendars are fetched by the backend for the office's city: its position, rounded as a pin's is, and its country and region. The office's street address, its name, its team and its teammates never leave the backend for an outside source, and the browser calls no outside source for an office (L2-044, L2-050). |

## Diagrams

### System context

A teammate reads each office's weather and closures in Mondino, which reads them from Open-Meteo
and the holiday and event calendars, giving each a place and nothing else.

![C4 system context for an office's weather and closures](diagrams/c4-context.png)

### Containers

Only the Mondino API calls an outside source; the Mondino web app reads the forecast and
closures from the API.

![C4 container view for an office's weather and closures](diagrams/c4-container.png)

### Components

`OfficeConditionsReader` asks `IOfficeForecastSource` once per city and the two calendars per
office. `CachedOfficeForecastSource` decorates `OpenMeteoForecastSource`, which maps conditions
with `WeatherConditionMapper`.

![C4 component view for an office's weather and closures](diagrams/c4-component.png)

### Class structure

`OfficeConditionsReader` depends on `IOfficeForecastSource`, `IHolidayCalendar` and
`IEventCalendar`, and produces an `OfficeForecastDto` and a list of `OfficeClosureDto` for each
`OfficeDto`, with a `ForecastState`.

![Class diagram for an office's weather and closures](diagrams/class-structure.png)

### Behaviour — read an office's weather and closures

One forecast call per distinct city, from the cache when it is fresh (L2-060); the source is
given the rounded position only (L2-064). The calendars give the office's closures and events
for 90 days (L2-061). A failing source gives `Unavailable`, or its last cached entries, and the
read still succeeds.

![Sequence diagram for reading an office's weather and closures](diagrams/sequence-read-conditions.png)

### Behaviour — show the sky and the closures

The page formats the forecast in the viewer's unit and the next closure's date in the office's
place; `OfficeCard` renders them, or the unavailable words, or the placeholders of an office just
added, which `OfficesStore.fill` replaces when the weather arrives (L2-060).

![Sequence diagram for showing an office's sky and closures](diagrams/sequence-show-sky.png)
