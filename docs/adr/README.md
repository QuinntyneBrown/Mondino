# Architecture decision records

A decision that shapes the code, with its reason, in the order it was made. A record is never
rewritten once it is accepted: a later record supersedes it and says so. Read the records for an
area before changing it. A departure from the platform's best practice (Angular, .NET,
Playwright, WCAG) needs a record here that gives its reason.

| # | Decision | Status |
|---|---|---|
| [0001](0001-frontend-workspace.md) | The frontend workspace: libraries read from source, one lint, Vitest | Accepted |
| [0002](0002-e2e-harness.md) | The e2e harness: fixtures answer the API, a set time, localhost only | Accepted |
| [0003](0003-backend-baseline.md) | The backend baseline: four layers, MediatR 12, InMemory until an engine is chosen | Accepted |
| [0004](0004-database-engine.md) | The database engine: PostgreSQL through EF Core, migrations and seed by the CLI | Accepted |
| [0005](0005-fetch-for-the-backend.md) | The browser calls the backend with `fetch`, so `HttpClient` stays out of the initial bundle | Accepted; budget superseded by 0018 |
| [0006](0006-postal-code-source.md) | The postal code source is GeoNames, and the city comes from Mondino's own list | Accepted |
| [0007](0007-join-form-runtime-in-the-initial-bundle.md) | Join's form brings Angular's runtime for outputs and render effects into the initial bundle | Accepted; budget and signal-query rule superseded by 0018 |
| [0004](0004-azure-hosting.md) | Hosted on one Azure App Service, deployed on every commit to main | Accepted |
| [0008](0008-session-and-cross-site-requests.md) | The session is a year-long sliding cookie, and the open requests refuse other sites | Accepted |
| [0009](0009-making-a-team.md) | Making a team keeps only a keyed fingerprint of the email, and reuses Join's lookup | Accepted |
| [0010](0010-protecting-team-data.md) | Every endpoint needs a session unless marked open, and the app is served under a nonce-based CSP | Accepted |
| [0011](0011-signing-in-with-an-emailed-link.md) | Sign-in links are mailed by Postmark from an outbox, and the link keeps its token in the fragment | Accepted |
| [0012](0012-drawing-the-globe.md) | The globe is drawn by three.js from a Blender-built glTF model and mask textures | Accepted; model split in two by 0030 |
| [0013](0013-turning-the-globe.md) | The globe turns from one frame loop, at numbers of its own, and only the Globe screen's globe turns on its own | Accepted |
| [0014](0014-drawing-the-pins.md) | The page places the pins over the globe, and the numbers that group, fade and label them | Accepted |
| [0015](0015-weather-source.md) | The weather comes from Open-Meteo, asked once per city and kept 15 minutes | Accepted |
| [0016](0016-no-limit-on-making-a-team.md) | Making a team has no rate limit, the one open request without one | Accepted; supersedes part of 0009 |
| [0017](0017-azure-postgresql.md) | The deployed database is an Azure PostgreSQL Flexible Server, reached without a password and migrated by the deployment | Accepted |
| [0018](0018-initial-bundle-budget.md) | The initial budget (290 kB warning, 300 kB error) pays for Angular's runtime, which lazy screens put in the main chunk | Accepted; supersedes the budgets of 0005 and 0007; budget tightened by 0030 |
| [0019](0019-moment-calendars.md) | Holidays come from OpenHolidays and Mondino's own calendar; races, events and sport from Mondino's own calendar | Accepted |
| [0020](0020-chosen-kinds-in-the-browser.md) | The viewer's chosen kinds of moment are read through `SETTINGS_STORE`, kept in the browser until Profile & Settings saves them | Accepted |
| [0021](0021-a-window-of-moments.md) | A long Moments list keeps a window of 60 rows in the page, moved by the page itself rather than by CDK virtual scrolling | Accepted |
| [0022](0022-a-teammates-own-lookup-limit.md) | A teammate's own postal code lookup is limited to 10 a minute for the teammate, so the rate limiter runs after the session is read | Accepted |
| [0023](0023-settings-kept-by-the-backend.md) | A teammate's settings are kept by the backend, and the browser keeps the display ones to draw the first screen | Accepted; extends 0020 |
| [0024](0024-what-leaving-deletes.md) | Leaving deletes the teammate's row and their sign-in links, ends the session by its absence, and keeps an empty team | Accepted; changes one line of 0011 |
| [0025](0025-the-refresh-rides-the-shells-clock.md) | The teammate screens share one clock, the refresh rides its minute, and the pins carry the viewer's own settings | Accepted; changes how 0012 binds the clock; takes up an alternative 0023 rejected |
| [0026](0026-one-breaker-for-every-outside-source.md) | Every outside source has one kind of breaker, an older answer is given while it fails, and two sources in a row share one 6-second deadline | Accepted; completes 0015 and 0019 |
| [0027](0027-breakpoints-where-the-mocks-break.md) | The layouts change where the mocks do, at breakpoints one Sass module names, and the Globe's globe fills its stage | Accepted |
| [0028](0028-an-ended-session-on-profile.md) | A store that is refused with 401 forgets the team, and its screen says an invite link is needed; there is no interceptor | Accepted; replaces the design's `sessionExpiredInterceptor` |
| [0029](0029-accessibility-as-the-mocks-draw-it.md) | The Globe announces a selection in its own live region, motion is read where it moves, and the specs measure what a sweep would | Accepted; replaces the design's `LiveAnnouncer` and `MotionPreference` |
| [0030](0030-fast-to-load-and-light-all-day.md) | The globe is drawn first from a light model, the API compresses and caches, detail steps down after 3 seconds under 30 frames a second, and a model of the phone's connection proves the load | Accepted; tightens 0018's budget; splits 0012's model |
| [0031](0031-telemetry-from-an-allow-list.md) | Telemetry is kept from an allow-list, exported over OTLP only when an endpoint is set, and the outside sources measure themselves | Accepted; renames 0003's `traceId` to `correlationId` |
| [0032](0032-offices.md) | An office's city comes from Mondino's own directory, a city's own holidays from Mondino's own calendar, one weather call serves a pin and an office, the seed sets who works where, and Offices refreshes with the shell's clock | Accepted |

Not decided yet: nothing a journey has reached.
