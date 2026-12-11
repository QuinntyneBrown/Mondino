# Mondino mocks

Static HTML mocks of every Mondino screen in every state: the screens before a team (Join, Sign
In, Create Team), the four screens of a team (Globe, Team, Moments, Profile & Settings), the
pages that say one thing, the dialogs, the notifications, and the brand sheet.
They are the design and the ultimate source of truth. `docs/design-system/`, `docs/specs/`, the
ADRs, `docs/detailed-designs/`, `AGENTS.md` and the code follow them.

They are transcribed from the **Mondino App** prototype in Magic Patterns (the *Global Teammate
Globe* OS; frames Join, Sign In, Create Team, Invite Needed, Globe, Team, Moments, Profile &
Settings, Left Team and Not Found, and its shared `Globe`, `AppShell`, `AuthLayout`,
`NoticePage`, `InviteDialog`, `OverlapBar`, feedback, pins, team and time code), as it stood on
26 November 2026 after its second pass: the cartoon globe, the screens for signing in and making
a team, the invite dialog, a team of 500, and its own dark theme. On 27 November 2026 the
prototype's `index.css` was read again for its new palette, in light and in dark: deep indigo ink
and sea, a violet pin, a teal leaf, a yellow sun and a lavender paper, in place of the navy ink, the
orange-red pin and the green leaf. Only the colours changed; the screens did not. The brand sheet,
`pages/brand`, is the *Mondino Brand* prototype's frame *Logo & Wordmark*, with the globe's colours
added from the app's theme.

On 30 November 2026 the prototype's **Offices** frame was transcribed, with its shared
`offices`, `AddOfficeDialog` and `OfficeBits` code and the fourth tab it adds to `AppShell`:
`pages/offices`, `dialogs/add-office` and `notifications/office-added`, and an "Offices" tab in
the header of every screen of a team. Offices also draws two states the requirements name and the
prototype does not: `fahrenheit-12-hour` (L2-060, criterion 2) and `just-added` (L2-060, criterion 6).

The prototype's separate **Mondino Admin** prototype (frames Overview, Offices, Office Detail,
People and Workspace Settings, with its `AdminShell` and `adminData.ts`) is transcribed beside
it, drawn on the same Offices pieces: `pages/admin-overview`, `admin-offices`, `admin-office`,
`admin-teammates` and `admin-settings`, the dialogs `admin-add-office`, `archive-office` and
`invite-teammates`, and their toasts. These screens have no L2 requirement, and Mondino Admin
works against rules `AGENTS.md` still states; see open questions 17 and 22 to 27 before anything
is built from them.

## How to open them

Open [`index.html`](index.html) from disk; nothing needs a server or a network. Each mock has a
bar at the bottom that lists the screen's other states and switches the theme.

- `?theme=dark` or `?theme=light` forces a theme; the `t` key switches it.
- `?chrome=0` hides the mock bar and the notes, leaving the screen as the product shows it.
- A dashed "Note" box says what a still page cannot show: motion, timing, focus.

```
docs/mocks/
  index.html            gallery of every screen and state (generated)
  manifest.json         the screens, their states and the L2 requirements each serves
  assets/tokens.css     imports the design system's tokens (docs/design-system/tokens/tokens.css)
  assets/ui.css         imports the design system's component CSS, then the brand sheet's own layout
  assets/mock.css, mock.js   the mock bar and notes; not product UI
  pages/<screen>/<state>.html
  dialogs/<dialog>/<state>.html
  notifications/<notification>/<state>.html
```

## Cast and catalog

The prototype's sample team is the cast, not rules. Every mock uses it.

- **Team:** Northwind. Its invite link is `mondino.app/join/northwind-7Kq2`.
- **The viewer:** Sofia Bianchi, Milan, Italy (postal code 20121, shown only on her own Join,
  Create Team and Profile & Settings; her email, sofia@northwind.co, only on her own Sign In,
  Create Team and "You need an invite link").
- **Now:** Monday 27 October 2025, 14:05 UTC, which is 15:05 in Milan. Temperatures in °C and a
  24-hour clock unless a mock says otherwise.

| Teammate | City, country | Time zone | Local time | Status | From Sofia | Weather | Moment |
|---|---|---|---|---|---|---|---|
| Tomás Herrera | Mexico City, Mexico | America/Mexico_City | 08:05 | Early morning | 7h behind | Partly cloudy, 22° | Holiday · Día de Muertos · 1 Nov; Sport · Clásico Nacional · 2 Nov |
| Jordan Lee | Austin, United States | America/Chicago | 09:05 | Working hours | 6h behind | Partly cloudy, 24° | Local event · Halloween on 6th Street · 31 Oct |
| Chloé Martin | São Paulo, Brazil | America/Sao_Paulo | 11:05 | Working hours | 4h behind | Showers, 26° | Formula 1 · São Paulo Grand Prix · 9 Nov |
| Liam O’Connor | Dublin, Ireland | Europe/Dublin | 14:05 | Working hours | 1h behind | Rainy, 9° | Holiday · October Bank Holiday · today |
| Kwame Mensah | Accra, Ghana | Africa/Accra | 14:05 | Working hours | 1h behind | Clear, 30° | Holiday · Farmers’ Day · 5 Dec |
| Luca Ferri | Milan, Italy | Europe/Rome | 15:05 | Working hours | Same time | Foggy, 13° | Formula 1 · Monza tickets on sale · 12 Nov |
| Sofia Bianchi (you) | Milan, Italy | Europe/Rome | 15:05 | Working hours | — | Foggy, 13° | Formula 1 · Monza tickets on sale · 12 Nov |
| Lena Fischer | Berlin, Germany | Europe/Berlin | 15:05 | Working hours | Same time | Cloudy, 8° | Local event · St. Martin’s lantern walk · 11 Nov |
| Mara Lindqvist | Stockholm, Sweden | Europe/Stockholm | 15:05 | Working hours | Same time | Cloudy, 6° | Holiday · Alla helgons dag · 1 Nov |
| Ahmed Al-Sayed | Dubai, United Arab Emirates | Asia/Dubai | 18:05 | Evening | 3h ahead | Clear, 32° | Holiday · UAE National Day · 2 Dec; Formula 1 · Abu Dhabi Grand Prix · 7 Dec |
| Priya Raman | Bengaluru, India | Asia/Kolkata | 19:35 | Evening | 4h 30m ahead | Stormy, 27° | Holiday · Karnataka Rajyotsava · 1 Nov |
| Aiko Tanaka | Tokyo, Japan | Asia/Tokyo | 23:05 | Probably asleep | 8h ahead | Clear, 14° | Holiday · Culture Day · 3 Nov |
| Noah Williams | Melbourne, Australia | Australia/Melbourne | 01:05 Tue | Probably asleep | 10h ahead | Windy, 18° | Sport · Melbourne Cup Day · 4 Nov |

So the Globe reads "13 teammates" and "12 time zones · 8 working · 2 asleep", and the Team
filters read "All 13", "Working now 8" and "Asleep 2". Luca joined in the prototype's second
pass, in Milan like Sofia, so the cast always has two pins in one place: on the globe they are
one group pin, "2". Tomás has two moments in the week, so his moment marker shows a count.
Eight moments fall this week: one today (Dublin) and seven in the next seven days; the panel
lists six of them. "Today" is the date in the moment's own place, so Melbourne Cup Day is seven
days off in Melbourne although it is eight days off in Milan.

A few states need something the cast cannot give at that hour, and say so in a note:

- **A team of 500**, in `globe/hundreds`, `team/hundreds` and `team/hundreds-no-match`: the
  prototype's seeded team (`bigTeam.ts`: the cast and 487 generated teammates in 40 cities),
  reproduced name for name, at the cast's "now": 38 time zones, 324 working, 42 asleep.
  `team/hundreds-crowded-city` moves 21 of Berlin's 36 to London, so that London's 64 show what
  follows a city's first 50 teammates: "14 more teammates in London. Search to find them."
- **A smaller team** of Sofia, Mara and Liam: `globe/quiet` and `team/quiet` (23:30 in Milan,
  nobody in working hours, every kind of moment turned off on the Globe) and `team/no-results`
  (mid-afternoon, no one asleep).
- **A week with no moment**, in `globe/no-moments`: the cast at its "now" with no moment where
  any teammate lives from today to 7 days ahead, so no pin carries a moment marker.
- **A team of one**, Sofia: `globe/empty`, `team/empty` and `create-team/created`.
- **Edges**, in `team/edge`: three more teammates with a very long name, a one-word name and a
  name typed as markup, on a 12-hour clock in °F.
- **A move**, in `profile/locating`, `location-found`, `invalid`, `lookup-unavailable` and
  `rate-limited`: Sofia types a Toronto postal code, M5V 2T6. (The prototype moves her to
  Berlin; the city is the cast's, not a rule.)
- **°F and the 12-hour clock**, the prototype's own controls, in `globe/fahrenheit-12-hour` and
  `team/edge`.
- **Sharing off**, in `globe/sharing-off` and `team/sharing-off`: Ahmed shares neither his weather
  nor whether he is working or asleep. (The prototype shows Lena.)

### Offices

The prototype gives Northwind three offices and adds seven teammates to work from them. Those
seven appear only on the Offices and Mondino Admin mocks; every other screen still draws the thirteen (see the
open questions).

| Office | Address | Hours, weekdays | Teammates | Desks | Local time | Weather | Next closure or event |
|---|---|---|---|---|---|---|---|
| Toronto (HQ) | 200 Wellington St W, Floor 9, Toronto, ON M5V 3C7 | 09:00–17:30 | Ethan Clarke, Maya Singh, Olivia Tremblay, Daniel Okoro | 40 | 10:05, 5h behind Sofia, Open | Rainy, 7° | Local event · Santa Claus Parade · 23 Nov |
| Milan (Sofia's office) | Via Tortona 31, 20144 Milano MI | 09:00–18:00 | Sofia Bianchi, Luca Ferri, Giulia Romano | 16 | 15:05, same time, Open | Foggy, 13° | Holiday · Ognissanti · 1 Nov |
| Rome | Via del Corso 184, 00187 Roma RM | 09:00–18:00 | Marco Conti, Chiara De Luca | 10 | 15:05, same time, Open | Partly cloudy, 18° | Holiday · Ognissanti · 1 Nov |

So Offices reads "3 offices · 9 teammates work from one · the rest are remote". Each office has a
five-day forecast, sunrise and sunset, and its closures and events from its own calendar.

- **After hours**, in `offices/after-hours`: the same Monday at 20:45 UTC. Toronto, at 16:45, is
  "Closing soon"; Milan and Rome, at 21:45, are "Closed".
- **Closed today**, in `offices/closed-today`: Monday 8 December 2025 at 14:05 UTC, Immacolata, a
  holiday on Milan's and Rome's calendars. Both read "Closed today" at every hour; Toronto, at
  09:05 and 6h behind, is "Open". Its sky is the cast's.
- **Night**, in `offices/night`: the same Monday at 22:05 UTC. Milan and Rome, at 23:05, are
  probably asleep, so Rome's partly cloudy sky takes its night icon, as a pin's does (L2-060
  criterion 4); Milan's fog has no night form, and Toronto, at 18:05, keeps its day icon. The
  forecast's days keep their day icons. All three read "Closed".
- **A new office**, in `dialogs/add-office` and `notifications/office-added`: Sofia adds Bologna,
  Via Indipendenza 8, 40121 Bologna BO, 12 desks, 09:00–18:00. Its weather is still on its way, in
  `offices/just-added`, `admin-offices/just-added` and `admin-office/empty`.

Mondino Admin draws the same three offices with their office leads and roles: Ethan Clarke
(office lead, Admin) and Olivia Tremblay (Admin) in Toronto, Sofia Bianchi (office lead, Owner)
in Milan, Marco Conti (office lead) in Rome, and Mara Lindqvist (Admin); everyone else is a
Member. Two invites wait: alessandro@northwind.co for Rome and priyanka@northwind.co for Toronto.

## Where the mocks depart from the prototype, and why

The prototype's second pass took up most of what the mocks had corrected in its first: no
postal code and no role on another teammate, no "Message" button, a moment marker with the
kind's icon, darker pin text and control edges, all four kinds of moment on. What is left:

| The prototype | The mocks | Why |
|---|---|---|
| Sign In has a state "No Mondino account uses sofia@northwind.co". | Not drawn. "Check your inbox" is shown whether or not the email is on a team. | A screen open to anyone must not tell anyone which emails Mondino knows (L2-043, L2-045). |
| "Check your inbox" has a button "I’ve clicked the link". | No such button. | It is how the prototype moves on. In the product the link in the email opens Mondino signed in. |
| A full team: "The team has used all 1,000 places on its plan. Ask a Northwind admin to make room". | "The team has all 500 of its places taken. Ask a teammate at Northwind to tell you when a place opens". | Mondino has no plans and no admins, and a team holds 500 (L2-005). |
| A reset invite link: "Someone at Northwind reset it". | "Someone on the team reset it". | A link that no longer works names no team (L2-001). |
| "ask a teammate for a fresh invite link", "you’ll need a new invite link". | "the team’s invite link". | The invite link never expires, as the invite dialog says, so leaving does not use it up. |
| The viewer's own panel on the Globe shows their postal code. | City and country only. | A postal code appears only on the teammate's own Join, Create Team and Profile & Settings (L2-007). |
| "8h ahead you". | "8h ahead of you". | Grammar. "7h behind you" and "same time as you" are the prototype's. |
| Team shows a teammate's status as a coloured dot beside the time. | The dot, and the status in words under the name. | A status is never given by colour alone (L2-015). |
| A moment marker is the same whether the moment is today or later in the week. | Today's is larger and ringed. | Today's moment is the one to notice, and it is stronger by more than colour (L2-021). |
| A pin pointed at shows a label with the name, and the city and first moment. | The lifted label also carries the local time and the weather. | A lifted pin is how a teammate is read on a small globe (L2-012). |
| "No one matches…" and a filter with nothing say "Try another filter." as a line of text. | The same words, in a live region. | So the change is announced (L2-039). |
| Join and Create Team list six countries; Profile & Settings types the country. | One list of the supported countries on all three. | One field, one shape. |
| Profile & Settings moves Sofia to "Berlin-Mitte". | A city: "Toronto, Canada." | Only the city is shown, and a pin is placed at the city (L2-006). |
| The invite dialog's "Reset link", and the copy button on the empty Globe's card, do nothing when pressed. | "Reset link" is drawn and noted as not designed; the card's "Copy" ends in the invite toasts. | See the open questions. |
| The globe calculates the night side from the clock at render time. | The default globe shows the night side at 14:05 UTC on 27 October 2025. | A fixed instant keeps the globe, local times and working-hour counts consistent across captures. |
| Moments on the same date keep the prototype’s sample-team order. | On 1 November, Mexico City comes first, followed by Stockholm and Bengaluru. | Both the Globe panel and Moments order same-date entries from west to east, as required by the L2 acceptance criteria. |
| Luca, in Milan like Sofia, has no moment, and only Sofia has “Monza tickets on sale”. | Luca has it too: on Team his “Coming up” is “Monza tickets on sale · 12 Nov”, and Moments lists it once for each of them, Luca first. | A moment belongs to every teammate where it happens, and appears once for each, naming them (L2-020). |
| On Moments, the Clásico Nacional’s kind icon is an image named “Sport”, beside the word “Sport”. | Hidden from assistive technology, as every other row’s icon. | The kind is said once, in words; an icon beside its own word is decorative (L2-030). |
| Join colours each nameless pin in its teammate’s colour. | Every nameless pin on Join is in the pin colour. | The initials beside the team’s name carry their teammates’ colours, so a coloured pin would tie a set of initials to a city; the initials are not tied to any pin (L2-001). |
| The globe fetches its land from a CDN and is drawn live with d3-geo. | A still SVG of the same cartoon globe, drawn into each mock. | Mocks open from disk with no network. |
| Fonts from Google Fonts. | Gabarito and Inter bundled in the design system. | Fonts are self-hosted, never from a CDN. |
| Leaf (`#0f7c8c`) is the only teal; the "Working hours" status is ink on leaf-soft. | The status is a darker teal, `--palette-leaf-strong` `#0c6e7c`, on leaf-soft. | The mocks name the status in the leaf's own colour, and leaf on leaf-soft is 4.06:1, under 4.5:1 for text (L2-041). |
| No colour for a warning's text or icon. | `--palette-sun-strong` `#7a5200`, an amber, on sun-soft (6.1:1) and as a toast's icon on paper in dark. | A warning's text needs 4.5:1 and sun itself is far under it (L2-041). |
| No raised surface in dark. | `--palette-night-raised` `#241a4f`, between the dark surface and its hairline. | Quiet fills and dialogs in dark need a step the prototype does not give; muted text keeps 6.1:1 on it. |
| A dialog's shadow is black at 30%. | The shadow colour at 30%, `--shadow-5`: the ink in light, black in dark. | Every other shadow is drawn in the prototype's own shadow token, which is the ink in light. |
| White initials on every teammate colour. | Seven of the thirteen teammate colours darkened. | 4.5:1 for text (L2-041). |
| A team of 500 on Team lists London before Accra, a city's teammates in the order the seed made them, and each teammate of one city with weather of their own. | Accra (−0.19°) before London (−0.13°), a city's teammates by name, and one weather for each city. | West to east is by offset, then longitude, then name (L2-026), and the weather is the city's, one reading for each (L2-018). |
| The Team search takes text of any length. | At most 60 characters, as "Your city" on Join. | What is typed in a search is limited in length (L2-044). |
| Tabs, filters and chips drawn about 30 px tall; the phone header 390 px wide at its narrowest. | The same look, each with a 44 px touch target, and a header that fits 320 px. | Every touch target is at least 44 × 44 px, and every screen works from the narrowest phone (L2-037, L2-039). |
| Every pin fades with its depth, its initials and label with it; "Working now 8" draws its count at 70%. | A labelled pin is drawn at full strength; a far pin fades and draws no initials until it lifts. The count is at full strength, in regular weight. | No text falls under 4.5:1, on the globe or in a tab (L2-041, ADR 0029). |
| The footers' links, the Team ribbon's markers and "Skip to content" are as tall as their text or their avatar. | The same look, each with a 44 px touch target. | Every touch target is 44 × 44 px (L2-039). |
| On a phone the header's four tabs scroll sideways, and "Moments" is cut off at 390 px. | Under 576 px the tabs take a second row of the header, as wide as the screen, in equal shares. | Navigation stays in the header and fits from 320 px (L2-038). |
| From 576 px the four tabs, the wordmark, "Invite teammate" and the avatar share one row, which runs 11 px past a 576 px window. | From 576 px to 640 px the header's gap is 12 px, not 24 px, and the app's tabs are padded 12 px, not 16 px. | Nothing scrolls sideways at 576 px (L2-037 criterion 6); journey 32 found it when Offices became the fourth tab. |
| Offices says "people": "9 people work from one", "4 people · 40 desks". | "teammates". | A person on Mondino is a teammate; no synonyms. |
| An office's avatars are buttons named only by a tooltip, with initials cut off by the next avatar. | Links named for the teammate, opening Globe with their pin selected, each a 44 px target, overlapping less. | Every control has a name and a 44 px target (L2-039). |
| An office's next closure shows a "calendar off" icon for a holiday and a ticket for an event. | The kind's own emblem, Holiday or Local event, with the kind said in words to assistive technology. | A closure is a moment of one of the four kinds (L2-020). |
| "Monday 27 Oct · 5h behind". | "Monday 27 Oct · 5h behind you". | As every other offset in the mocks. |
| An office is open by a coloured dot and a word. | The same, and "Closing soon" has a ring around its sun dot. | The word carries the status; the dot only repeats it (L2-041). |
| "Add an office" can fail only by a missing city or address. | It can also fail to save: `add-office/failed` keeps what was typed and offers "Try again". | The backend can refuse or be unreachable. |
| Each forecast day's high and low are only numbers. | Assistive technology hears "High 9°" and "Low 4°". | A number alone does not say which it is. |

Offices and Mondino Admin depart from the prototype in these places:

| The prototype | The mocks | Why |
|---|---|---|
| "Workspace", "People", "members", "person", "people". | "Team", "Teammates", "teammate", "teammates"; the admin's fourth screen is "Settings", titled "Team settings". | The words the specs use, and no synonyms. |
| People lists every member's email under their name, and searches "by name or email". | A teammate's row shows their city and country; the search is by name. | An email is never shown to another teammate. An invite still waiting shows the address its sender typed. |
| People has a "Last active" column ("4 min ago", "Yesterday"). | Not drawn. | Mondino has no presence or activity tracking. |
| Office Detail shows each person's job title ("Head of engineering"). | The teammate's role in Mondino only (Owner, Admin, Member). | Join asks for no job title, and none is shown on another teammate. |
| "Good morning, Sofia" at any hour. | "Good afternoon, Sofia" at 15:05; the greeting follows the local hour. | The cast's "now". |
| "Open Mondino" is hidden under 1024 px. | It is the last item of the admin's tabs there. | No screen is built for one form factor. |
| The admin's own "Copy" on the invite link answers "Saved." | It ends in the invite link toast, as the app's does. | It copies; it saves nothing. |
| A field in error is ringed in pin, with a line under it. | The kit's field error, and a summary at the top of the dialog that links to each field. | An invalid form shows its errors inline and in a summary (as Join does). |
| "America/Toronto · 5h behind of you". | "America/Toronto · 5h behind you". | Grammar. |
| The switch is pin when on; the kinds of moment are sun when pressed; the archive button is pin ink with a fixed hover colour. | The kit's switch (leaf), chip (ink) and danger button. | One component, one look, read from tokens. |
| The add-office dialog is 520 px wide, the invite dialog 480 px. | The form dialog (`dialog__panel--form`, 528 px) for adding an office, the same one from Offices and from the admin, and the kit's 440 px for inviting by email. | The kit has one dialog width and one for a long form; one dialog is drawn once. |

The prototype draws Offices in four states and the admin screens in one to four each. The loading
and error states of all six screens, `offices/fahrenheit-12-hour` and `just-added`, `admin-overview/empty`,
`admin-office/empty`, `hours-changed` and `weather-unavailable`, `admin-teammates/filtered` and
`no-results`, the dialogs' busy and failed states and every failure toast are the mocks' own.

The prototype now draws most states itself. These are still the mocks' own, written from the L2
requirements: Join's error summary, Profile & Settings with the lookup down or rate limited,
Team with long and odd names, Team with a city of more than 50 (`team/hundreds-crowded-city`), the Globe in °F on a 12-hour clock, the Globe's week with no moment
(`globe/no-moments`: "No moments this week.", with "All moments" under it), Team with no one in
working hours (`team/quiet`, whose note carries "Show everyone" as the note for Asleep does) and with a
teammate who shares neither their weather nor their status (`team/sharing-off`: no status, and a dash
named "Weather not shared"), and the brand sheet's notes.

## The globe

The product's globe is a 3D model built in Blender (L2-008). The mocks draw it still, in the
prototype's cartoon look: a blue ocean with a deeper rim, green land with sand and forest, ice
caps, puffy clouds, a glossy shine, a hard drop shadow and an ink outline, with the night side
shaded in dusk from the sun's position at the cast's "now". They design the interface around the
globe and the look it aims for; which renderer draws it is decided in an ADR.

The globe's colours are tokens of their own (`--color-globe-*`, in the design system): ocean,
land, sand, ice, cloud and night, a little deeper in dark, where the outline is light. Pins and
their labels are HTML over the picture, placed at the positions the projection gives. Pins that
would cover each other are one group pin with a count; where the 3D globe cannot be drawn, the
still picture keeps its pins.

## Open questions and assumptions

1. **Signing in after joining by invite link.** Sign In emails a link to a "work email", and
   Create Team asks for one. Join asks for a name, a country and a postal code and no email, so
   a teammate who joined by invite link has no email to sign in with. Whether Join should ask
   for one, or such a teammate comes back another way, is not designed. Nothing is built for it
   until it is.
2. **A sign-in link that has expired or was already used.** "It works once, for the next 15
   minutes." What opening it afterwards shows is not designed.
3. **"Reset link".** The invite dialog draws it and Join says what a reset link looks like to
   someone who opens it. What it asks before it acts, and what the dialog shows afterwards, is
   not designed; anyone on the team can press it, since Mondino has no admins.
   Until it is, the built invite dialog leaves "Reset link" out (journey 16): a control that
   does nothing when pressed is not built, so its foot keeps the count alone, "13 on the team ·
   link never expires". An unusable link already has one answer on Join, "This invite link no
   longer works" (L2-001).
4. **The palette.** Decided, on 27 November 2026: the prototype's indigo and violet palette is
   applied, in light and in dark: deep indigo ink and sea, a violet pin, a teal leaf, a yellow sun
   and a lavender paper. "Current" (navy ink and sea with an orange-red pin), Fjord, Candy Pop and
   Lagoon stay on the *Palette Variants* canvas as history. The change was made in the primitives
   at the top of `docs/design-system/tokens/tokens.css`, with the steps the prototype does not
   give worked out again (see the departures above), and in the files that cannot read a token:
   the logo files, the favicon and the brand sheet's printed values. The globe's colours and the
   thirteen teammate colours did not change. Two teammate colours, 4 and 12, are violet like the
   pin; a pin carries its teammate's initials and a nameless pin on Join has none, so the two are
   told apart by more than colour.
5. **Dark theme.** Decided: the prototype now has one, and the mocks use its values, read again
   with the indigo and violet palette. The design system adds the steps the prototype's sixteen
   values do not give (a raised surface, the danger and warning surfaces), and in dark draws an
   error's edge in the brighter pin, as the prototype's re-pointed pin does.
6. **"Invite teammate".** Decided, and changed: the header button opens the invite dialog
   (`dialogs/invite`), on a phone as an icon. It no longer copies the link straight to the
   clipboard. "Message" stays out: Mondino has no chat.
7. **A team of hundreds.** Decided for 500: group pins on the Globe, the day ribbon as a bar
   chart past 40 teammates, and Team with a search and a section per city. Moments for a team
   of 500 looks as `moments/default` draws it: the page holds a window of its rows as the list
   is scrolled, which the eye does not see, so nothing more is drawn (L2-047, ADR 0021).
8. **A count on a moment marker.** Decided: two or more moments this week show their number.
9. **Create Team's postal code lookup.** Decided (journey 5): Create Team looks its postal code
   up as Join does and shows Join's words, `create-team/locating`, `found`, `not-found` and
   `lookup-unavailable`, while its button keeps reading "Create team". A postal code lookup
   refused with 429 shows Join's countdown, `create-team/rate-limited`
   ([ADR 0009](../adr/0009-making-a-team.md)). The request to make the team has no rate limit
   and is never refused for coming too often ([ADR 0016](../adr/0016-no-limit-on-making-a-team.md)).
10. **Time zones.** The Globe counts distinct IANA time zones, as the prototype does: twelve for
    the cast, worked out at 14:05 UTC.
11. **The Team filter** is a tab list and the Moments filter a set of pressed buttons, as L2-028
    and L2-030 word them.
12. **The initials on Join** are those of the five teammates who joined most recently, with
    their colours and nothing else: no name, no city.
13. **The countries** on Join, Create Team and Profile & Settings are the supported list to
    begin with: Australia, Brazil, Canada, Germany, Ghana, India, Ireland, Italy, Japan, Mexico,
    Sweden, United Arab Emirates and the United States.
14. **Leaving.** `left-team` takes the team's name from the screen the teammate left from;
    opened or reloaded without it, its title reads "You’ve left the team". Someone on no team
    who opens a screen sees `invite-needed` in place. `dialogs/leave-team` draws Sofia with 12
    other teammates; with one, the text says "for your 1 teammate", and with none, "Your pin
    comes off the team’s globe, along with your weather and moments. To come back you’ll need
    the team’s invite link." The prototype draws neither.
15. **The sheet's width.** `dialogs/invite` says a dialog is a sheet "under 576 px", as L2-037
    and the design system's dialog page do; the component CSS made it one under 640 px, with the
    Globe's stage. Journey 16 brought the CSS to 576 px (36rem), the phone's own breakpoint.
16. **Offices' requirements.** L1-019 and L2-058 to L2-065 (30 November 2026), with Offices
    added to L2-038's navigation and the phone header's second row of tabs. AGENTS.md still
    describes "four screens" and needs bringing in line, and an ADR covers where an office's
    city search, calendar and weather come from, before any code.
17. **Mondino Admin works against the product's own rules.** It has admins, members, an owner,
    roles, deactivating and moving teammates, archiving offices and deleting the team. AGENTS.md
    says Mondino has "no admins or roles: whoever makes a team is a teammate like any other", and
    a further application needs its own ADR. The mocks draw it, as designed, and nothing of it is
    built until the Purpose in `AGENTS.md` and L1 say what Mondino now is, L2 requirements are
    written for each screen (their manifest entries carry none), an ADR decides the admin
    application and how a role is given, taken and checked by the backend, and the design system
    documents what the admin adds (`page-head`, `disclosure`, `data-table`, `meter`, `admin`,
    `admin-nav`, and the rows the admin lists). Until then, anyone on the team can add an office,
    as anyone can invite.
18. **Not designed in Mondino App:** how a teammate says which office they work from ("Your
    office" and an office's teammates come from the prototype's data, and no screen in Mondino App
    sets them); editing or removing an office; and what a teammate who leaves does to an office's
    count. Mondino Admin draws some of these, with roles (open question 17); nothing is built for
    them until they are designed for Mondino.
19. **The cast.** The prototype adds seven teammates (Ethan, Maya, Olivia and Daniel in Toronto;
    Giulia in Milan; Marco and Chiara in Rome) to the shared team, so its Globe and Team now count
    20. The mocks draw them on Offices and Mondino Admin only; the other screens keep the thirteen
    until the cast is transcribed again. An avatar of one of the seven opens `globe/selected`,
    which shows Tomás, and stands in for their own panel.
20. **A street address and desks.** An office's street address, postal code included, is the
    office's, not a teammate's, so it is shown to the team; a teammate's postal code still never
    is (L2-007). A pin is still placed at the city. Desks are a count the team keeps and nothing
    checks them. Mondino Admin assigns a teammate to an office, which then says the street where
    they work to the whole team; whether that is wanted is undecided.
21. **Choosing an office's city** uses a place search answered by the backend, as the postal code
    lookup is: the browser never calls a place service itself. The prototype offers nine cities;
    which places the backend knows, and the message when its search is down, are not designed.
22. **Who may open Mondino Admin.** Offices has "Add office" for every teammate; the admin has it
    too. Nothing is drawn for a Member who opens the admin.
23. **Inviting by email with a role.** The admin's "Invite teammates" sends an invite to a work
    email, with an office and a role; a teammate otherwise joins through the team's one invite
    link and gives no email (open question 1). The two ways in are not reconciled, and an
    invite's address is shown to every admin while it waits.
24. **"Recent changes" and reminders.** Overview lists who changed what and when. It is drawn as
    a record of changes to the team's offices; whether it is the "activity tracking" Mondino
    does not have is undecided. "Remind teammates before a closure" promises a note the day
    before; Mondino has no notifications to carry it.
25. **Controls that are drawn and do nothing yet.** In the prototype these do nothing when
    pressed, and what each opens or asks is not designed: "Edit details", "Assign teammates",
    "Move" and "Add" (a closure) on an office; "More" on a teammate's row; "Revoke" asks nothing
    before it acts; "Delete Northwind…"; and where an archived office is restored, which the
    archive dialog promises "from Settings". None is built before its design exists.
26. **Offices are not on the globe.** The prototype keeps them to their own tab, since an
    office's pin would cover the teammates in the same city.
27. **One Offices vocabulary.** Mondino Admin was transcribed in its own classes and then redrawn
    on the ones Offices settled (`badge`, `office-status--open`, `weather-now__more`,
    `weather-now--pending`, `forecast--pending`, and `forecast__day` for the day's name), so the
    two draw an office, its weather and its days the same way.

## Coverage

<!-- coverage:start -->

Legend: ✅ mock exists · ➖ not applicable (reason in manifest) · ❌ missing

### Pages

| Screen | default | loading | empty | error | locating | found | not-found | lookup-unavailable | choosing-city | invalid | submitting | join-failed | rate-limited | team-full | invite-unusable | sent | created | selected | selected-self | selected-asleep | pin-lifted | just-joined | group | hundreds | sharing-off | quiet | no-moments | globe-unavailable | fahrenheit-12-hour | weather-unavailable | working | asleep | no-results | edge | hundreds-crowded-city | hundreds-no-match | closures-open | after-hours | closed-today | night | just-added | hours-changed | filtered | location-found | Requirements |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Join (`join`) | [✅](pages/join/default.html) | [✅](pages/join/loading.html) | ➖ | [✅](pages/join/error.html) | [✅](pages/join/locating.html) | [✅](pages/join/found.html) | [✅](pages/join/not-found.html) | [✅](pages/join/lookup-unavailable.html) | [✅](pages/join/choosing-city.html) | [✅](pages/join/invalid.html) | [✅](pages/join/submitting.html) | [✅](pages/join/join-failed.html) | [✅](pages/join/rate-limited.html) | [✅](pages/join/team-full.html) | [✅](pages/join/invite-unusable.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | `L2-001`, `L2-002`, `L2-003`, `L2-004`, `L2-005`, `L2-006`, `L2-037`, `L2-040`, `L2-045`, `L2-049`, `L2-052`, `L2-053` |
| Sign In (`sign-in`) | [✅](pages/sign-in/default.html) | ➖ | ➖ | [✅](pages/sign-in/error.html) |  |  |  |  |  | [✅](pages/sign-in/invalid.html) | [✅](pages/sign-in/submitting.html) |  |  |  |  | [✅](pages/sign-in/sent.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | `L2-037`, `L2-039`, `L2-041`, `L2-044`, `L2-045`, `L2-052` |
| Create Team (`create-team`) | [✅](pages/create-team/default.html) | ➖ | ➖ | [✅](pages/create-team/error.html) | [✅](pages/create-team/locating.html) | [✅](pages/create-team/found.html) | [✅](pages/create-team/not-found.html) | [✅](pages/create-team/lookup-unavailable.html) |  | [✅](pages/create-team/invalid.html) | [✅](pages/create-team/submitting.html) |  | [✅](pages/create-team/rate-limited.html) |  |  |  | [✅](pages/create-team/created.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | `L2-003`, `L2-004`, `L2-006`, `L2-037`, `L2-039`, `L2-044`, `L2-045`, `L2-053` |
| Invite Needed (`invite-needed`) | [✅](pages/invite-needed/default.html) | ➖ | ➖ | ➖ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | `L2-038`, `L2-043`, `L2-052`, `L2-053` |
| Globe (`globe`) | [✅](pages/globe/default.html) | [✅](pages/globe/loading.html) | [✅](pages/globe/empty.html) | [✅](pages/globe/error.html) |  |  |  |  |  |  |  |  |  |  |  |  |  | [✅](pages/globe/selected.html) | [✅](pages/globe/selected-self.html) | [✅](pages/globe/selected-asleep.html) | [✅](pages/globe/pin-lifted.html) | [✅](pages/globe/just-joined.html) | [✅](pages/globe/group.html) | [✅](pages/globe/hundreds.html) | [✅](pages/globe/sharing-off.html) | [✅](pages/globe/quiet.html) | [✅](pages/globe/no-moments.html) | [✅](pages/globe/globe-unavailable.html) | [✅](pages/globe/fahrenheit-12-hour.html) | [✅](pages/globe/weather-unavailable.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  | `L2-005`, `L2-007`, `L2-008`, `L2-009`, `L2-010`, `L2-011`, `L2-012`, `L2-013`, `L2-014`, `L2-015`, `L2-016`, `L2-017`, `L2-018`, `L2-019`, `L2-021`, `L2-022`, `L2-023`, `L2-024`, `L2-025`, `L2-033`, `L2-034`, `L2-037`, `L2-038`, `L2-040`, `L2-049`, `L2-054` |
| Team (`team`) | [✅](pages/team/default.html) | [✅](pages/team/loading.html) | [✅](pages/team/empty.html) | [✅](pages/team/error.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | [✅](pages/team/hundreds.html) | [✅](pages/team/sharing-off.html) | [✅](pages/team/quiet.html) |  |  |  | [✅](pages/team/weather-unavailable.html) | [✅](pages/team/working.html) | [✅](pages/team/asleep.html) | [✅](pages/team/no-results.html) | [✅](pages/team/edge.html) | [✅](pages/team/hundreds-crowded-city.html) | [✅](pages/team/hundreds-no-match.html) |  |  |  |  |  |  |  |  | `L2-007`, `L2-014`, `L2-015`, `L2-016`, `L2-018`, `L2-019`, `L2-026`, `L2-027`, `L2-028`, `L2-034`, `L2-037`, `L2-038`, `L2-044`, `L2-047`, `L2-049`, `L2-054`, `L2-056` |
| Offices (`offices`) | [✅](pages/offices/default.html) | [✅](pages/offices/loading.html) | [✅](pages/offices/empty.html) | [✅](pages/offices/error.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | [✅](pages/offices/fahrenheit-12-hour.html) | [✅](pages/offices/weather-unavailable.html) |  |  |  |  |  |  | [✅](pages/offices/closures-open.html) | [✅](pages/offices/after-hours.html) | [✅](pages/offices/closed-today.html) | [✅](pages/offices/night.html) | [✅](pages/offices/just-added.html) |  |  |  | `L2-038`, `L2-049`, `L2-058`, `L2-059`, `L2-060`, `L2-061`, `L2-065` |
| Admin · Overview (`admin-overview`) | [✅](pages/admin-overview/default.html) | [✅](pages/admin-overview/loading.html) | [✅](pages/admin-overview/empty.html) | [✅](pages/admin-overview/error.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| Admin · Offices (`admin-offices`) | [✅](pages/admin-offices/default.html) | [✅](pages/admin-offices/loading.html) | [✅](pages/admin-offices/empty.html) | [✅](pages/admin-offices/error.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | [✅](pages/admin-offices/just-added.html) |  |  |  |  |
| Admin · Office (`admin-office`) | [✅](pages/admin-office/default.html) | [✅](pages/admin-office/loading.html) | [✅](pages/admin-office/empty.html) | [✅](pages/admin-office/error.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | [✅](pages/admin-office/weather-unavailable.html) |  |  |  |  |  |  |  |  |  |  |  | [✅](pages/admin-office/hours-changed.html) |  |  |  |
| Admin · Teammates (`admin-teammates`) | [✅](pages/admin-teammates/default.html) | [✅](pages/admin-teammates/loading.html) | ➖ | [✅](pages/admin-teammates/error.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | [✅](pages/admin-teammates/no-results.html) |  |  |  |  |  |  |  |  |  | [✅](pages/admin-teammates/filtered.html) |  |  |
| Admin · Settings (`admin-settings`) | [✅](pages/admin-settings/default.html) | [✅](pages/admin-settings/loading.html) | ➖ | [✅](pages/admin-settings/error.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| Moments (`moments`) | [✅](pages/moments/default.html) | [✅](pages/moments/loading.html) | [✅](pages/moments/empty.html) | [✅](pages/moments/error.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | [✅](pages/moments/no-results.html) |  |  |  |  |  |  |  |  |  | [✅](pages/moments/filtered.html) |  | `L2-007`, `L2-020`, `L2-029`, `L2-030`, `L2-037`, `L2-038`, `L2-049`, `L2-054` |
| Profile & Settings (`profile`) | [✅](pages/profile/default.html) | [✅](pages/profile/loading.html) | ➖ | [✅](pages/profile/error.html) | [✅](pages/profile/locating.html) |  |  | [✅](pages/profile/lookup-unavailable.html) |  | [✅](pages/profile/invalid.html) |  |  | [✅](pages/profile/rate-limited.html) |  |  |  |  |  |  |  |  |  |  |  | [✅](pages/profile/sharing-off.html) |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | [✅](pages/profile/location-found.html) | `L2-007`, `L2-019`, `L2-022`, `L2-031`, `L2-032`, `L2-033`, `L2-034`, `L2-035`, `L2-036`, `L2-037`, `L2-038`, `L2-049`, `L2-054` |
| Left Team (`left-team`) | [✅](pages/left-team/default.html) | ➖ | ➖ | ➖ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | `L2-036`, `L2-052`, `L2-053` |
| Not Found (`not-found`) | [✅](pages/not-found/default.html) | ➖ | ➖ | ➖ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | `L2-038` |
| Brand: Logo & Wordmark (`brand`) | [✅](pages/brand/default.html) | ➖ | ➖ | ➖ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | `L2-038`, `L2-041` |

### Dialogs

| Screen | default | busy | invalid | copy-failed | failed | choosing-city | no-match | city-chosen | Requirements |
|---|---|---|---|---|---|---|---|---|---|
| Invite teammates (`invite`) | [✅](dialogs/invite/default.html) | ➖ | ➖ | [✅](dialogs/invite/copy-failed.html) |  |  |  |  | `L2-039`, `L2-054`, `L2-055` |
| Leave the team (`leave-team`) | [✅](dialogs/leave-team/default.html) | [✅](dialogs/leave-team/busy.html) | ➖ |  | [✅](dialogs/leave-team/failed.html) |  |  |  | `L2-036`, `L2-039` |
| Leave without saving (`unsaved-changes`) | [✅](dialogs/unsaved-changes/default.html) | ➖ | ➖ |  |  |  |  |  | `L2-035`, `L2-039` |
| Add an office (`add-office`) | [✅](dialogs/add-office/default.html) | [✅](dialogs/add-office/busy.html) | [✅](dialogs/add-office/invalid.html) |  | [✅](dialogs/add-office/failed.html) | [✅](dialogs/add-office/choosing-city.html) | [✅](dialogs/add-office/no-match.html) | [✅](dialogs/add-office/city-chosen.html) | `L2-062`, `L2-063`, `L2-065` |
| Add an office (Admin) (`admin-add-office`) | [✅](dialogs/admin-add-office/default.html) | ➖ | ➖ |  |  |  |  |  |  |
| Archive an office (`archive-office`) | [✅](dialogs/archive-office/default.html) | [✅](dialogs/archive-office/busy.html) | ➖ |  | [✅](dialogs/archive-office/failed.html) |  |  |  |  |
| Invite teammates (Admin) (`invite-teammates`) | [✅](dialogs/invite-teammates/default.html) | [✅](dialogs/invite-teammates/busy.html) | [✅](dialogs/invite-teammates/invalid.html) |  | [✅](dialogs/invite-teammates/failed.html) |  |  |  |  |

### Notifications

| Screen | info | success | warning | danger | saving | Requirements |
|---|---|---|---|---|---|---|
| Save bar (`settings-bar`) | [✅](notifications/settings-bar/info.html) | [✅](notifications/settings-bar/success.html) | ➖ | [✅](notifications/settings-bar/danger.html) | [✅](notifications/settings-bar/saving.html) | `L2-035` |
| Invite link toast (`invite-link`) | ➖ | [✅](notifications/invite-link/success.html) | ➖ | [✅](notifications/invite-link/danger.html) |  | `L2-054` |
| Could not refresh (`refresh-banner`) | ➖ | ➖ | [✅](notifications/refresh-banner/warning.html) | ➖ |  | `L2-048`, `L2-049` |
| Office added toast (`office-added`) | ➖ | [✅](notifications/office-added/success.html) | ➖ | ➖ |  | `L2-060`, `L2-062` |
| Office added toast (Admin) (`admin-office-added`) | ➖ | [✅](notifications/admin-office-added/success.html) | ➖ | ➖ |  |  |
| Office hours toast (`office-hours`) | ➖ | [✅](notifications/office-hours/success.html) | ➖ | [✅](notifications/office-hours/danger.html) |  |  |
| Invite sent toast (`invite-sent`) | ➖ | [✅](notifications/invite-sent/success.html) | ➖ | ➖ |  |  |
| Teammate moved toast (`teammate-moved`) | ➖ | [✅](notifications/teammate-moved/success.html) | ➖ | [✅](notifications/teammate-moved/danger.html) |  |  |
| Team settings toast (`team-settings`) | ➖ | [✅](notifications/team-settings/success.html) | ➖ | [✅](notifications/team-settings/danger.html) |  |  |

<!-- coverage:end -->

## Checking and looking

```sh
python .claude/skills/writing-html-mocks/scripts/check_mocks.py docs/mocks --write   # regenerates index.html and the coverage above, then checks
python .claude/skills/writing-html-mocks/scripts/screenshot_mocks.py docs/mocks      # every mock at 360, 768 and 1280 px, light and dark, into docs/mocks/.cache/
```

The design system extracted from these mocks is in [`docs/design-system/`](../design-system/README.md). The mocks render through its tokens and component CSS, so a token changed there changes every mock.
