# 0032: An office's city comes from Mondino's own directory, a city's own holidays from Mondino's own calendar, one weather call serves a pin and an office, the seed sets who works where, and Offices refreshes with the shell's clock

**Status:** Accepted (journey 31, Settle the offices docs). Builds on
[ADR 0006](0006-postal-code-source.md), [ADR 0015](0015-weather-source.md),
[ADR 0019](0019-moment-calendars.md), [ADR 0025](0025-the-refresh-rides-the-shells-clock.md),
[ADR 0026](0026-one-breaker-for-every-outside-source.md) and
[ADR 0031](0031-telemetry-from-an-allow-list.md); changes none of them.

## Context

L1-019 and L2-058 to L2-065 add Offices: the places a team works from, each with its own clock,
opening hours, local holidays and a five-day forecast. The four designs under
`docs/detailed-designs/offices/` left five things open before any code:

- **Where an office's city comes from.** "Add an office" finds the city first (L2-062), by a
  search the backend answers. L2-064 criterion 3 asks that, when it is answered from an outside
  source, the request carries only the text typed.
- **A city's own holidays.** Milan's Sant’Ambrogio (7 December) closes the Milan office and not
  the Rome one (L2-061 criterion 1). `IHolidayCalendar.HolidaysInAsync` takes a country only;
  OpenHolidays knows Italy's national holidays and its regions', not a city's patron saint. The
  holiday calendar may learn a country, a region and a year, and nothing about the office or the
  team (L2-064 criterion 2).
- **One weather call for a pin and an office in one city** (L2-060 criterion 7). A pin needs the
  weather now (`IWeatherSource`, ADR 0015); an office needs more of it (how it feels, the wind, the
  humidity, sunrise and sunset) and five days ahead (`IOfficeForecastSource`).
- **Who works from an office.** The Offices cast has nine teammates who work from one; seven of
  them (Ethan, Maya, Olivia and Daniel in Toronto, Giulia in Milan, Marco and Chiara in Rome) are
  not among the thirteen the other screens draw (open question 19 of `docs/mocks/README.md`).
  How a teammate says which office they work from is not designed (L2-058), so nothing in the
  product sets `Teammate.OfficeId`, and nothing should until it is.
- **Whether an open Offices screen refreshes.** L2-048 refreshes pins, weather and moments every
  15 minutes on the shell's clock (ADR 0025); Offices reads its own data, and an office just added
  arrives with its forecast pending (L2-060 criterion 6).

## Decision

- **An office's city comes from Mondino's own city directory.** `ICityDirectory` gains
  `SearchAll(text, max)` over `BundledCityDirectory`: the cities of all thirteen supported
  countries (Australia, Brazil, Canada, Germany, Ghana, India, Ireland, Italy, Japan, Mexico,
  Sweden, the United Arab Emirates and the United States, ADR 0006) whose name, region or country
  name starts with the text, accents and case ignored, largest first, at most five. An office can
  be in any of those countries and no other: "Lisbon" matches nothing, as `add-office/no-match`
  draws. The directory is in the process, so the search calls no outside source, needs no timeout,
  cache or breaker, and L2-064 criterion 3 holds because no request is made. The city is stored
  as a `City` row by `PinCities.HoldAsync`, with its `DirectoryId` and `Region`, as a joining
  teammate's is; it settles the office's position, time zone and calendar.
- **A city's own holidays are held in Mondino's own calendar, and only offices read them.**
  `calendar.json` entries of kind `holiday` gain an optional `cityId`, the city's id in the
  directory (Milan's `3173435`); Sant’Ambrogio is entered once a year for Milan with it. Nothing
  about the city is sent anywhere: `MondinoCalendar` is in the process. The outside holiday
  calendar is still asked by `HolidaysInAsync(countryCode, first, last)` and so learns the country
  and the years of the window; a regional holiday is matched to the city's region in Mondino, by
  `CalendarEntry.BelongsTo` (the region where the calendar needs it, L2-064 criterion 2).
  `IHolidayCalendar` keeps its signature. An office's closures are the holidays that
  `CalendarEntry.ClosesOffice(city)` keeps: those that belong to the city as a pin's do, and those
  whose `cityId` is the city's `DirectoryId`. A teammate's moments do not change: `BelongsTo`
  leaves out an entry with a `cityId`, so a Milan teammate's Moments, panel and marker are as they
  were. No requirement asks for a city's own holiday among a teammate's moments; one that does
  changes `BelongsTo`, not the calendar. A closure's title and detail are the calendar's own
  words; the cast's ("Ognissanti", "All Saints’ Day · national holiday") are given by the e2e
  fixtures, as every cast word is.
- **One Open-Meteo request serves a pin and an office, cached once by the rounded position.**
  `OpenMeteoWeatherSource` asks, for the position rounded to two decimal places and nothing else,
  the current temperature, apparent temperature, weather code, wind speed and relative humidity,
  and the daily maximum, minimum, weather code, maximum wind speed, sunrise and sunset for five
  days, with `timezone=auto` so Open-Meteo gives the city's own dates and times from the position
  alone. (Journey 34 added the daily maximum wind, so a dry, windy day maps to `Wind` as a pin's
  weather now does; and, since `timezone=auto` makes the current time the city's own, a pin's
  `ObservedAt` is that time less the answer's `utc_offset_seconds`.) It
  answers a `CityWeather` (`Now`, a `Weather`, and the `OfficeForecast`'s other parts, or the
  forecast missing when the daily part is). `CachedWeatherSource` holds one entry per rounded
  position and implements both `IWeatherSource` (it gives `Now`) and `IOfficeForecastSource` (it
  gives the `OfficeForecast`); one instance is registered for both. A pin and an office in one
  city, read in any order, make one call every 15 minutes (`FreshFor`); while the source fails
  each is given the city's last good answer under 3 hours old (`ServedFor`); one `SourceBreaker`
  (ADR 0026) and the 5-second timeout cover both; at most 10,000 cities are held; and telemetry
  records the call once, as source `weather` (ADR 0031). A pin's weather no longer comes from a
  request that asks only for the current conditions: the five days add a few hundred bytes to each
  answer, and no second request.
- **The seed and the fixtures set who works where; the product does not.** `Teammate.OfficeId`
  has a private setter and no domain method, command or endpoint sets it. `NorthwindSeed` adds
  Toronto and Rome to its cities; the three offices (Toronto, the HQ, 40 desks, 09:00–17:30;
  Milan, 16 desks; Rome, 10 desks; both 09:00–18:00) with their street addresses; and the seven
  teammates who work from them, with their colours. It sets `OfficeId` for each teammate of an
  office through EF Core's change tracker
  (`database.Teammates.Entry(teammate).Property(t => t.OfficeId).CurrentValue`), as data a
  future design would set, and the backend's acceptance tests set it the same way on their
  InMemory store. It adds only what is missing, as it does now; a seeded Northwind then has
  nineteen teammates, and twenty once Sofia joins, as the prototype's. Sofia is not seeded, so
  her "Your office" is given only when she is set to work from Milan, as the tests and fixtures
  do. In the e2e, `frontend/e2e/fixtures/offices.ts` answers `GET /api/teams/{teamId}/offices`
  and `GET .../offices/{officeId}` with the cast's offices, its nine teammates by id, name,
  initials and colour only, Sofia's and Luca's ids those of `pins.ts`; the pins fixture keeps the
  thirteen, so every other spec is unchanged. An avatar of one of the seven links to
  `/globe?teammate={id}`; on a seeded or real team the Globe selects that teammate's pin; with
  the thirteen-pin fixture the Globe finds no such pin and takes the id out of the address, as it
  does for any id that is no pin of the team. The specs prove the link's address for the seven,
  and the selected pin through Sofia's and Luca's avatars; `globe/selected` stays the mocks'
  stand-in.
- **Offices refreshes with the shell's clock.** `OfficesStore`, provided by `OfficesPage`, reads
  `CLOCK.minute` (the one `TeamShell` binds) and refreshes when 15 minutes or more have passed
  since its last good read and none is pending, as `TeamStore` does (ADR 0025): no timer of its
  own, nothing while the tab is hidden, at once on return after 15 minutes. A failed refresh keeps
  what the screen shows and is tried again at the next minute tick; no banner is drawn for it, so
  none is shown (`TeamShell`'s banner still speaks for the pins). An office just added arrives
  from `POST .../offices` with `ForecastState` `Pending`, since that answer does not wait on the
  weather source; `OfficesStore.added(office)` appends its card and calls `fill(officeId)` at once,
  which reads `GET .../offices/{officeId}`, which does ask the source and answers `Available` or
  `Unavailable`. When `fill` fails the placeholders stay, and the next refresh fills them. The
  store's state goes when the teammate leaves Offices; leaving cancels a pending read.

## Consequences

- No new outside source, setting or rate limit beyond the city search's own (`office-city-search`,
  30 a minute per teammate, L2-063 criterion 8). The weather source's settings are unchanged.
- The cities an office can be in are the cities a pin can be in. A country added to the
  directory (ADR 0006) adds offices there too.
- A city's own holiday is a line in `calendar.json`, kept by hand, as Mondino's other entries are.
  A city without one has its country's and region's holidays only.
- `CachedWeatherSource` and `OpenMeteoWeatherSource` change shape in journey 34; their existing
  tests keep proving the pins' weather, and the office's forecast is proven beside them, including
  one call for a pin and an office in one city.
- A seeded Northwind's Globe and Team count nineteen or twenty teammates, while the mocks of those
  screens draw thirteen; the cast is not rules (open question 19), and no e2e spec reads the seed.
- The words "We’ll try again on the hour" (L2-060 criterion 5) promise less than the refresh does:
  an unavailable forecast is asked again within 15 minutes. The words stay as the mock has them.
- Rejected: asking OpenHolidays by subdivision (it has no city's patron saint, and a region would
  close every Lombard office on Milan's day); a second Open-Meteo client and cache for the forecast
  (two calls per city, two breakers that fail apart); a public `Teammate.WorkFrom` or an endpoint
  that sets `OfficeId` before its design exists; a refresh timer in `OfficesStore`.
