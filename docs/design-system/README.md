# Mondino design system

Extracted from [docs/mocks](../mocks/README.md) on 26 November 2026, as the mocks were transcribed again from the second pass of the Mondino App prototype in Magic Patterns. Its colours were brought to the prototype's indigo and violet palette on 27 November 2026. Open [index.html](index.html) locally; nothing needs a server or a network.

The mocks are the design and the source of truth. This system is what they already decided, written down once: the tokens, the component CSS, and a page for every foundation, component and pattern. The mocks render through this system's `tokens.css` and `components.css`, so the two cannot drift apart.

It holds 12 foundations, 44 components and 8 patterns, extracted from the mocks of Mondino App: 82 mocks of 17 screens, then Offices, its “Add an office” dialog and its toast. The Mondino Admin mocks are not documented: nothing of the admin is built until it has requirements and an ADR (open question 17 in the mocks’ README). Light and dark are both designed: dark is the prototype's own dark theme, and in it the globe is the same picture a little deeper, with a light outline.

## Foundations

| Page | Covers |
|---|---|
| [Colour](foundations/color.html) | Lavender paper, deep indigo ink, violet pin, yellow sun, teal leaf, the globe in light and in dark; 13 teammate colours; both themes; contrast |
| [Typography](foundations/typography.html) | Gabarito and Inter, the roles, tabular figures |
| [Spacing](foundations/spacing.html) | The 4 px scale and component sizes |
| [Layout](foundations/layout.html) | Breakpoints, the grid, each screen’s template |
| [Elevation](foundations/elevation.html) | Shadows, surfaces, layers |
| [Shape](foundations/shape.html) | Radii and borders |
| [Motion](foundations/motion.html) | Durations, the globe, reduced motion |
| [Iconography](foundations/iconography.html) | Weather, moments, interface icons |
| [Theming](foundations/theming.html) | Token tiers, light and the prototype’s own dark, tokens.json |
| [Responsive](foundations/responsive.html) | What each component does at each width |
| [Accessibility](foundations/accessibility.html) | The WCAG 2.2 AA commitments |
| [Content](foundations/content.html) | Vocabulary, style, numbers, microcopy |

## Components

| Component | Variants | States | Source mocks |
|---|---|---|---|
| [Button](components/button.html) | Primary, secondary, danger, link-style, icon-only; On inverse, on the save bar; Block: the full width of its container | Default, Hover, Focus, Active, Disabled, Busy | `pages/join/found`, `pages/sign-in/default`, `pages/globe/error`, `pages/globe/selected`, `dialogs/leave-team/default`, `dialogs/invite/default`, `pages/profile/default`, `notifications/settings-bar/info` |
| [Link](components/link.html) | Inline: the other way in, under a form, and “Choose moments” in a note. Standalone with an arrow: “All moments”, “2 more on the Team page”. | Default, Hover, Focus | `pages/globe/default`, `pages/globe/quiet`, `pages/join/default`, `pages/sign-in/default` |
| [Segmented control](components/segmented-control.html) | Navigation: links with aria-current="page"; Filter: tabs with counts; Setting: radios. The chosen one carries a tick as well as the fill. | Default, Hover, Focus, Chosen | `pages/team/default`, `pages/profile/default`, `pages/globe/default` |
| [Text field](components/text-field.html) | Text, and a postal code with tabular figures; An email: type="email", with the email keyboard on a phone; With an icon at its start (.input-wrap): a city search; Search (.input--search): a pill, 44 px tall, above a large team | Default, Focus, Invalid, Read-only | `pages/join/default`, `pages/join/invalid`, `pages/join/submitting`, `pages/join/lookup-unavailable`, `pages/profile/default`, `pages/sign-in/default`, `pages/create-team/default`, `pages/team/hundreds` |
| [Select](components/select.html) | One | Default, Focus, Invalid, Disabled | `pages/join/default`, `pages/profile/locating` |
| [Form field](components/form-field.html) | Field row: country and postal code share a row from 576 px; With an error; Field row with an action: “Look up” beside the postal code, on Profile & Settings; With help: a line under the control; With an icon at the start of the control (.input-wrap): “Your city”, which takes the postal code’s place on Join while the lookup is down | Default, Invalid | `pages/join/invalid`, `pages/join/default`, `pages/profile/default`, `pages/create-team/default`, `pages/join/lookup-unavailable` |
| [Lookup message](components/lookup-message.html) | On Join and Create Team: private, finding, found, not found; On Profile & Settings: found, and not found. Both say what happens to the pin. | — | `pages/join/default`, `pages/join/locating`, `pages/join/found`, `pages/join/not-found`, `pages/create-team/default`, `pages/profile/location-found`, `pages/profile/invalid` |
| [Copy field](components/copy-field.html) | In the invite dialog: with a visible label, on the canvas colour; On Create Team: named by aria-label, on the surface colour | Default, Copying was refused: the link selected and focused | `dialogs/invite/default`, `dialogs/invite/copy-failed`, `pages/create-team/created` |
| [Switch](components/switch.html) | With a moment’s emblem (on, and off), and with a hint: the two things a teammate shares; Off: the hint changes to say what teammates see instead | Off, On, Focus | `pages/profile/default`, `pages/profile/sharing-off`, `pages/globe/sharing-off` |
| [Chip](components/chip.html) | The Moments filter | Default, Hover, Focus, Pressed | `pages/moments/default`, `pages/moments/filtered`, `pages/moments/no-results` |
| [Avatar](components/avatar.html) | Single, and a group with rings | — | `pages/team/default`, `pages/globe/selected`, `pages/join/default`, `pages/moments/default` |
| [Status](components/status.html) | Early morning 07:00–08:59, Working hours 09:00–17:59, Evening 18:00–22:59, Probably asleep 23:00–06:59; Dot beside a local time: always with the status in words nearby | — | `pages/globe/selected`, `pages/globe/selected-asleep`, `pages/team/default`, `pages/globe/sharing-off`, `pages/profile/sharing-off` |
| [Emblem](components/emblem.html) | The four kinds on soft sun; solid for today or a card; plain when a kind is switched off | — | `pages/globe/default`, `pages/moments/default`, `pages/profile/default`, `pages/brand/default` |
| [Card](components/card.html) | Invite card: raised, over the globe; Pin card: flat, with a small globe | — | `pages/globe/empty`, `pages/profile/default`, `pages/team/empty` |
| [Dialog](components/dialog.html) | Invite: a close button, the invite link in a copy field, and a foot with the team’s count and “Reset link”; Form (`dialog__panel--form`, 528 px): “Add an office”; Destructive, an alert dialog: a danger button, focus on “Stay”; Confirm, an alert dialog: the safe choice is primary and takes focus | Default, City chosen, Invalid, Busy, Failed, Copying was refused | `dialogs/invite/default`, `dialogs/invite/copy-failed`, `dialogs/add-office/*`, `dialogs/leave-team/default`, `dialogs/leave-team/busy`, `dialogs/leave-team/failed`, `dialogs/unsaved-changes/default` |
| [Toast](components/toast.html) | Success (the invite link was copied; you have just joined), and failure | — | `notifications/invite-link/success`, `notifications/invite-link/danger`, `dialogs/invite/copy-failed`, `pages/globe/just-joined` |
| [Alert](components/alert.html) | Warning with an action; warning with a countdown; danger; and a form’s error summary; Banner: across the top of a screen | — | `pages/profile/lookup-unavailable`, `pages/join/rate-limited`, `pages/profile/rate-limited`, `pages/join/join-failed`, `pages/join/invalid`, `pages/sign-in/error`, `pages/create-team/error`, `dialogs/leave-team/failed`, `pages/team/weather-unavailable`, `notifications/refresh-banner/warning` |
| [Save bar](components/save-bar.html) | Unsaved, saving, saved, could not save | — | `notifications/settings-bar/info`, `notifications/settings-bar/saving`, `notifications/settings-bar/success`, `notifications/settings-bar/danger` |
| [Skeleton](components/skeleton.html) | Title, text, pill, control, and a composed row | — | `pages/globe/loading`, `pages/team/loading`, `pages/moments/loading`, `pages/profile/loading`, `pages/join/loading` |
| [Spinner](components/spinner.html) | In a message, and in a busy button | — | `pages/join/locating`, `pages/join/submitting`, `notifications/settings-bar/saving`, `dialogs/leave-team/busy` |
| [Empty state](components/empty-state.html) | Nothing yet: Moments with nothing in the next 90 days; Could not load: the Globe; A filter or a search found nothing: a title, a line and a button that clears it, with the filter still in view; A team of one, on Team: a card that asks for one thing; In the Globe’s panel, when every kind of moment is switched off: a note with a way to turn some back on | — | `pages/globe/error`, `pages/team/error`, `pages/moments/error`, `pages/profile/error`, `pages/moments/empty`, `pages/moments/no-results`, `pages/team/no-results`, `pages/team/hundreds-no-match`, `pages/team/empty`, `pages/globe/quiet` |
| [Skip link](components/skip-link.html) | One | Hidden, Focused | `pages/globe/default` |
| [App header](components/app-header.html) | A tab current; Profile & Settings current: the avatar is ringed; On a phone, drawn at 360 px: the mark without the wordmark, and “Invite teammate” as an icon with the same accessible name | — | `pages/globe/default`, `pages/profile/default`, `pages/globe/hundreds`, `dialogs/invite/default` |
| [Auth](components/auth.html) | Sign In: one field and one button, beside a globe with no pins; Create Team: the form column, with five fields, help under the email and the privacy line under the postal code; Create Team, once the team is made: a kicker, a title, the invite link in a copy field, and one action; A notice in the form’s place: a link was sent; the invite link no longer works; the invite could not be opened; the team is full | — | `pages/sign-in/default`, `pages/sign-in/invalid`, `pages/sign-in/submitting`, `pages/sign-in/error`, `pages/sign-in/sent`, `pages/create-team/default`, `pages/create-team/invalid`, `pages/create-team/submitting`, `pages/create-team/error`, `pages/create-team/created`, `pages/join/default`, `pages/join/invite-unusable`, `pages/join/error`, `pages/join/team-full` |
| [Notice page](components/notice-page.html) | Left Team, Invite Needed and Not Found. Each has the small globe above its title, as under Anatomy; it is left out here. | — | `pages/left-team/default`, `pages/invite-needed/default`, `pages/not-found/default` |
| [Logo](components/logo.html) | On paper; On ink; App icon: the mark reversed out of ink, and on pin | — | `pages/brand/default`, `pages/join/default`, `pages/globe/default` |
| [Globe](components/globe.html) | With the team’s pins: Globe; Nameless pins on Join; one pin on Profile & Settings; the placeholder while it loads; The legend: the night side, a moment this week, teammates close together (a group pin), and how to turn it | Turning, Holding on a pin, Loading, Still picture | `pages/globe/default`, `pages/globe/selected`, `pages/globe/group`, `pages/globe/hundreds`, `pages/globe/loading`, `pages/globe/globe-unavailable`, `pages/join/default`, `pages/sign-in/default`, `pages/profile/default`, `pages/invite-needed/default` |
| [Pin](components/pin.html) | A teammate; you (an ink ring); with today’s moment; a group pin (two teammates in one city, and 68 across three cities); a nameless pin on Join; your pin on Join | At rest, Pointed at, Focused, Selected, New | `pages/globe/default`, `pages/globe/pin-lifted`, `pages/globe/selected`, `pages/globe/just-joined`, `pages/globe/group`, `pages/globe/hundreds`, `pages/join/found` |
| [Pin label](components/pin-label.html) | At rest by day; at night (the night icon); time only, when weather is not shared or unavailable; lifted | At rest, Lifted | `pages/globe/default`, `pages/globe/pin-lifted`, `pages/globe/weather-unavailable`, `pages/globe/fahrenheit-12-hour`, `pages/globe/hundreds` |
| [Moment marker](components/moment-marker.html) | The four kinds, this week; today; and a count, when a pin has two or more moments this week | — | `pages/globe/default`, `pages/globe/pin-lifted`, `pages/globe/quiet` |
| [Panel row](components/panel-row.html) | A moment (solid emblem when it is today), and a teammate with their local time | Default, Hover, Focus | `pages/globe/default`, `pages/globe/group`, `pages/globe/hundreds`, `pages/globe/quiet` |
| [Teammate panel](components/person-panel.html) | On the night side: Melbourne’s own day, the night form of the weather, and no shared working hours; Your own panel: “(you)”, and no offset or overlap; A group pin selected: the count, where they are, a close button, then a block per city with its local time and its teammates | Shares everything, Weather unavailable, Shares neither | `pages/globe/selected`, `pages/globe/selected-self`, `pages/globe/selected-asleep`, `pages/globe/sharing-off`, `pages/globe/weather-unavailable`, `pages/globe/group` |
| [Moment card](components/moment-card.html) | Cards, stacked in a panel; Pills, in the Team table | — | `pages/globe/selected`, `pages/globe/sharing-off`, `pages/team/default` |
| [Moment row](components/moment-row.html) | Today’s moment; Rows in a group | Default, Hover, Focus | `pages/moments/default`, `pages/moments/filtered`, `pages/moments/loading` |
| [Overlap bar](components/overlap-bar.html) | Two hours shared; No shared working hours | — | `pages/globe/selected`, `pages/globe/selected-asleep`, `pages/globe/fahrenheit-12-hour` |
| [Day ribbon](components/day-ribbon.html) | A small team: each teammate is a marker, and one row is enough; A large team, past 40 teammates: a bar for each half hour, the count over the tallest, and how many are in working hours | Marker, Marker, hover, Marker, focus | `pages/team/default`, `pages/team/edge`, `pages/team/empty`, `pages/team/hundreds` |
| [Team table](components/team-table.html) | Rows: a teammate, you, and someone asleep (night icon); Weather unavailable: the cell says so; times and status stay; A large team: the search beside the filter, the column headings once, and a section per city (two of Honolulu’s four rows shown here) | Default, Hover | `pages/team/default`, `pages/team/working`, `pages/team/asleep`, `pages/team/weather-unavailable`, `pages/team/edge`, `pages/team/hundreds`, `pages/team/hundreds-no-match` |
| [City section](components/city-section.html) | Under the shared column headings: a city open (two of Honolulu’s four rows shown here), and two closed | Closed, Open, Hover, Focus | `pages/team/hundreds`, `pages/team/hundreds-no-match` |
| [Office](components/office.html) | The HQ (“HQ”); your office (“Your office”); just added, with no one working from it (“No one works from Bologna yet · 12 desks”); Closing soon; Closed; °F on a 12-hour clock; weather unavailable | Avatar link: Default, Hover, Focus; Loading (placeholder card); Pending (weather on its way) | `pages/offices/default`, `pages/offices/after-hours`, `pages/offices/closures-open`, `pages/offices/fahrenheit-12-hour`, `pages/offices/weather-unavailable`, `pages/offices/just-added`, `pages/offices/loading`, `pages/offices/empty`, `pages/offices/error` |
| [Office status](components/office-status.html) | Open, Closing soon (a ring round its dot), Closed, Closed today | — | `pages/offices/default`, `pages/offices/after-hours` |
| [Weather now](components/weather-now.html) | °C on a 24-hour clock; °F on a 12-hour clock | Default, Pending, Unavailable | `pages/offices/default`, `pages/offices/fahrenheit-12-hour`, `pages/offices/weather-unavailable`, `pages/offices/just-added`, `notifications/office-added/success` |
| [Forecast](components/forecast.html) | °C; °F | Default, Pending, Unavailable | `pages/offices/default`, `pages/offices/fahrenheit-12-hour`, `pages/offices/weather-unavailable`, `pages/offices/just-added` |
| [Closures](components/closures.html) | Three, closed; three, open; two | Closed, Open, Hover, Focus | `pages/offices/default`, `pages/offices/closures-open`, `pages/offices/fahrenheit-12-hour` |
| [City search](components/city-search.html) | Empty; cities offered; no match; chosen | Default, Hover, Focus, Invalid, Disabled | `dialogs/add-office/default`, `dialogs/add-office/choosing-city`, `dialogs/add-office/no-match`, `dialogs/add-office/city-chosen`, `dialogs/add-office/invalid`, `dialogs/add-office/busy`, `dialogs/add-office/failed` |

Components from the skill's core set that Mondino does not have, and so are not documented: menu, textarea, checkbox, slider, date picker, file upload, sidebar, breadcrumb, pagination, stepper, drawer, popover, tooltip, progress bar. None appears in a mock, and the product stays small on purpose. One is added here when a mock first needs it. Two that the mocks now draw have no page of their own: the combobox (“Your city”, on Join while the postal code lookup is down) is documented on [Text field](components/text-field.html) and [Form field](components/form-field.html), and the disclosure that the core set calls an accordion is the [City section](components/city-section.html).

## Patterns

| Pattern | Covers |
|---|---|
| [Forms](patterns/forms.html) | Mondino has four forms: joining a team, signing in, making a team, and your own settings. All ask for very little and lose nothing. |
| [Feedback and loading](patterns/feedback-and-loading.html) | Every action answers at once, where the teammate is looking, and waiting always says what it is waiting for. |
| [Empty and error states](patterns/empty-and-error-states.html) | What Mondino says when there is nothing to show, when a filter or a search found nothing, when it could not load, and when a screen is not for this person. |
| [Navigation and page structure](patterns/navigation-and-page-structure.html) | A handful of screens and one header. The whole app stays this small. |
| [Dialogs and overlays](patterns/dialogs-and-overlays.html) | Mondino interrupts four times only. Everything else happens in place. |
| [Data tables and lists](patterns/data-tables-and-lists.html) | How Mondino lists teammates and moments: in an order that means something, with a row that opens the globe, at any size of team. |
| [Notifications](patterns/notifications.html) | Mondino sends one thing, the sign-in link a teammate asks for. Everything else it tells you on the screen you are looking at. |
| [Content and tone](patterns/content-and-tone.html) | A small, warm product about people far apart. It speaks plainly and never claims to know more than a clock and a calendar can tell. |

## Tokens

- `tokens/tokens.css` is the source of truth: primitives, semantic tokens, light and dark.
- `tokens/tokens.json` is the same tokens in the W3C Design Tokens format, generated from it.
- `tokens/contrast-pairs.json` lists every foreground and background pairing a component relies on; all are checked in both themes.
- `assets/components.css` is the component CSS, with component tokens (`--btn-*`, `--field-*`, `--pin-*`, `--dialog-*`, `--toast-*`) that alias semantic ones.
- `assets/fonts/` holds Gabarito and Inter (SIL Open Font License).
- `assets/logo/` holds the logo as standalone SVG files, drawn from the *Mondino Brand* prototype's mark: `mark.svg` and `mark-on-ink.svg`, `lockup.svg` and `lockup-on-ink.svg` (mark and wordmark), `wordmark.svg`, and `app-icon.svg` and `app-icon-pin.svg`. The wordmark is Gabarito bold as outlines, so the files need no font.
- A teammate's own colour is one of 13 (`--palette-teammate-1` to `-13`, set by `.hue-1` to `.hue-13`); each holds 4.5:1 under white initials.

## Changelog

### 3 December 2026: Offices

The Offices mocks (`pages/offices`, `dialogs/add-office`, `notifications/office-added`, transcribed on 30 November 2026) are documented. Their CSS was already in `assets/components.css`, written when they were transcribed; this pass writes it down, gives one raw width a token and tidies two rules. No class was renamed, so the mocks render as before. Mondino Admin's pieces (`page-head`, `disclosure`, `closure-list`, `data-table`, `meter`, `admin`, `admin-nav`, `badge--square`, `office-status--sm`, `forecast--full`, `office__grid--now`, `office__clock--hero`) are not documented: the admin is not built and has no requirement.

**Components added.** [Office](components/office.html), [Office status](components/office-status.html), [Weather now](components/weather-now.html), [Forecast](components/forecast.html), [Closures](components/closures.html) and [City search](components/city-search.html), listed under Offices on the index and in every page's navigation.

**Components changed.** [Dialog](components/dialog.html): the form dialog, `dialog__panel--form`, 528 px from 576 px and a sheet from the bottom under it, used by “Add an office”, beside the 440 px every other dialog has; its states (default, city chosen, invalid, busy, failed), focus, copy and sources. Its responsive note said a dialog was `--layout-overlay-max` (448 px) wide; the stylesheet draws it 440 px, and the note now says so. [Dialogs and overlays](patterns/dialogs-and-overlays.html): Mondino interrupts four times, not three.

**Tokens added.** `--layout-dialog-form-max` (`33rem`, 528 px), the form dialog's width, in place of a raw `33rem` in `assets/components.css`; on [Layout](foundations/layout.html) and in `tokens.json`. It is a dimension, the same in light and dark. No colour token was needed: every colour the Offices pieces use was already a semantic token.

**Stylesheet tidied.** `.office__closures time` reads `--space-20` in place of a raw `5rem` (the same value). The pending weather's placeholder sizes (`.weather-now--pending .skeleton--num`, `.skeleton--short`), which Offices uses, moved out of the Mondino Admin section to sit beside `.weather-now--pending`, unchanged.

**Contrast pairs added**, both themes (light / dark):

| Pair | Where | Light | Dark |
|---|---|---|---|
| `--color-fg-people` on `--color-people-subtle` | “Your office” and “New” badges; the chosen city's pin icon | 6.94:1 | 6.61:1 |
| `--color-fg-default` on `--color-people-subtle` | the chosen city's name | 12.70:1 | 13.14:1 |
| `--color-fg-muted` on `--color-people-subtle` | the chosen city's region and country | 5.23:1 | 5.78:1 |
| `--color-warning-icon` on `--color-bg-surface` | the ring round the “Closing soon” dot | 6.92:1 | 9.45:1 |

The rest of what Offices draws reuses pairs already checked: text and muted text on the surface (15.72 / 15.37 and 6.47 / 6.77), “HQ” (`--color-fg-inverse` on `--color-bg-inverse`, 14.33 in both), the next closure on soft sun (13.91 / 11.34), a city row pointed at (12.71 / 13.86, its region 5.23 / 6.10), the open dot (4.90 / 7.39 against 3:1), the error text (8.60 / 7.73) and the chosen city's edge (`--color-people` on the surface).

### 27 November 2026: the prototype's indigo and violet palette

The Mondino App and Mondino Brand prototypes changed palette: deep indigo ink and sea, a violet pin, a teal leaf, a lavender paper, and a sun a shade warmer, in light and in dark. Colours only: no layout, type, spacing, motion or copy changed, and no token, class or page was renamed. The globe's colours and the 13 teammate colours are unchanged. Values are in `tokens/tokens.css`.

**Tokens changed (light).**

| Token | Change |
|---|---|
| `--palette-paper`, `-land`, `-line`, `-line-strong`, `-muted`, `-ink-soft`, `-ink`, `-sea`, `-night` | The prototype's paper, land, line, edge, muted, ink-soft, ink, sea and night. |
| `--palette-pin`, `-pin-soft`, `-sun`, `-sun-soft`, `-leaf`, `-leaf-soft` | The prototype's violet pin, sun and teal leaf, and their soft fills. |
| `--palette-pin-strong` | The prototype's pin-ink, `#5a22c2`: pin as text and links, and now the danger button. |
| `--palette-pin-solid` | `#4519a0`, the prototype's "Leave Northwind" when pointed at. `--color-danger-solid` points at pin-strong and `--color-danger-solid-hover` at pin-solid; they pointed the other way, but the prototype draws the button in its pin-ink and darkens it on hover. |
| `--palette-leaf-strong` | `#0c6e7c`, the mocks' own: leaf is 4.06:1 on leaf-soft, under 4.5:1 for the status's text. |
| `--palette-sun-strong` | Worked out again and kept, `#7a5200`: 6.1:1 on the new sun-soft. |
| `--color-bg-backdrop`, `--color-night-band`, `--color-globe-shadow`, `--shadow-color` | Rebuilt from the new night (`21 10 61`) or ink (`26 20 102`), each with its alpha kept. |

**Tokens changed (dark).** `--palette-pin-dark`, `-pin-light`, `-pin-deep`, `-sun-dark`, `-sun-deep`, `-leaf-light`, `-leaf-deep` and `--palette-night-canvas`, `-surface`, `-line`, `-line-strong`, `-muted`, `-fg` take the prototype's dark values. `--palette-night-raised` is the mocks' own step again, `#241a4f`. `--color-danger-border` points at `--palette-pin-dark` in dark: the light pin is 2.6:1 on the dark surface, and the prototype's own pin is the brighter one in dark.

**Tokens added.** `--shadow-5`, a centred dialog's shadow (`0 24px 60px`, the shadow colour at 30%), in place of a raw `rgb(0 0 0 / .3)` in `assets/components.css`, which `check_design_system.py` reported.

**Assets changed.** The seven logo files are drawn in the new ink, paper and pin. The brand sheet prints the new values; sea is "Brand indigo".

**Pages changed.** Colour (the description, and the primitives' notes), Theming (the example value), Elevation (`--shadow-5`), Globe and Day ribbon (prose that named the old colours).

### 26 November 2026: the mocks transcribed again from the prototype's second pass

Page URLs and existing token names are unchanged. Values are in `tokens/tokens.css`.

**Tokens changed (dark theme).** Dark was this system's own; it is now the prototype's.

| Token | Change |
|---|---|
| `--palette-night-surface`, `-raised`, `-line`, `-line-strong`, `-muted`, `-fg` | New values: the prototype's dark surface, hairline, control edge, muted text and ink. `-raised` stays the mocks' own step. |
| `--palette-night-canvas` | New: the prototype's dark paper. In dark, `--color-bg-canvas` and `--color-bg-surface-sunken` point at it; they pointed at `--palette-night`. |
| `--palette-pin-light`, `--palette-pin-deep`, `--palette-sun-deep`, `--palette-leaf-light`, `--palette-leaf-deep` | New values: the prototype's dark pin-ink, pin-soft, sun-soft, leaf and leaf-soft. |
| `--palette-pin-dark`, `--palette-sun-dark` | New. In dark, `--color-people` and `--color-moment` point at them, a step brighter than in light. |
| `--color-working` (dark) | Points at `--palette-leaf-light`; it pointed at `--palette-leaf`. |
| `--palette-ocean-dark`, `-ocean-deep-dark`, `-grass-dark`, `-grass-deep-dark`, `-sand-dark`, `-ice-dark`, `-cloud-dark`, `-dusk-dark` | New: the globe in dark. Every `--color-globe-*` role points at them in dark; the globe was the same in both themes. |
| `--color-globe-outline`, `--color-globe-shadow` (dark) | The outline is the dark ink, a light line; it was night. The shadow is softer. |

**Tokens added.** `--palette-teammate-13` (with `.hue-13`), `--layout-notice-art`, `--layout-search-width`, `--ribbon-density-height`.

**Components added.** [Auth](components/auth.html), [Notice page](components/notice-page.html), [Copy field](components/copy-field.html), [City section](components/city-section.html).

**Components changed.**

| Component | Change |
|---|---|
| App header | “Invite teammate” opens the invite dialog, and is an icon alone under 768 px with the same accessible name. The header tightens under 416 px and again under 360 px. The bare header is in no mock. |
| Dialog | A third dialog, the invite dialog, with a close button, a label and a foot (`dialog__close`, `dialog__label`, `dialog__meta`). Leaving the team and leaving unsaved changes are `role="alertdialog"`. New copy throughout. |
| Toast | A failure (`toast--danger`) is a raised surface with a pin edge and a danger icon, not ink. One paragraph in place of a title and a line. A third toast, “You’re on the map.” |
| Pin, Pin label, Globe | Pins that would cover each other are one group pin with a count at every globe size; nothing fans out. The legend gains “Teammates close together” (`legend-swatch--group`). The still picture keeps its pins (`globe-screen__still`). The globe has dark colours. |
| Moment marker | Two or more moments this week show their count (`moment-marker--count`). |
| Teammate panel, Panel row | A selected group pin lists its teammates by city, with a close button (`panel__head`, `panel__city`). A teammate who shares neither weather nor status has a private note (`panel__note`) and no working-hours overlap. Lists stop at six, with a count beside “In working hours now” (`panel__count`). The “Message” button, which was never in the mocks, is gone from the page. |
| Day ribbon | Past 40 teammates it is a bar chart of how many teammates are at each half hour (`day-ribbon__track--density`, `__bars`, `__bar`, `__bar-count`, `__summary`, `__scroll`). |
| Team table | The offset column is “Compared to you”. A large team has a search and a section per city (`team-head`, `section-head__tools`, `input--search`). |
| Empty state | A filter or search that found nothing has a title, a line and a button (`list-note__title`). A team of one on Team has a card (`invite-prompt`). The pages that say one thing moved to Notice page. |
| Form field, Text field, Lookup message | Help under a field; “Look up” at the end of the postal code’s row on Profile & Settings (`field-row__action`); a field with an icon at its start (`input-wrap`); “Your city” while the lookup is down; a work email. |
| Alert, Save bar, Switch, Status, Link, Card, Button | New copy. The second sharing switch is “Share whether I’m working or asleep”; off, it hides status at every hour. No mock uses the information alert. |

**Copy.** An offset reads “7h behind”, “4h 30m ahead”, “Same time”. An error's title names what did not load: “The globe didn’t load”. The cast is 13: “13 teammates”, “12 time zones · 8 working · 2 asleep”.

**Contrast pairs added.** Initials on teammate colour 13; the icon and the pin edge of a failure toast; text and band labels on the day ribbon's working-hours band; the globe's outline against the page.

## Drift found in the mocks

| Mock | Issue | Resolution |
|---|---|---|
| `notifications/invite-link/*`, `notifications/settings-bar/*` (dark) | The sun icon on a toast and the save bar fell to 1.7:1 on the paper surface they have in dark. | New token `--color-fg-inverse-accent`: sun in light, a deeper sun in dark. |
| `assets/ui.css` | 11 px and 10 px text written as raw sizes in seven places. | Tokens `--font-size-2xs` and `--font-size-3xs`, kept for a pin's initials, a pin label and marks under a bar. |
| `assets/ui.css` | Icon sizes of 14 px, 12 px and 10 px written raw. | Tokens `--icon-size-xs` and `--icon-size-2xs`; 12 px snapped to `--space-3`. |
| `assets/ui.css` | A 2 px radius used four times beside the 4 px one. | Folded into `--radius-sm`; the scale is five radii and full. |
| `assets/ui.css` | Widths written raw: the short field (11 rem), dialog and save bar (28 rem), toast (26 rem), invite card (20 rem), a notice (30 rem). | Tokens `--layout-field-short`, `--layout-overlay-max` (toast snapped to it), `--layout-invite-card-width`; the notice uses `--layout-container-message`. |
| `assets/ui.css` | The danger button had no hover state for a still page, and buttons no active state. | `data-state` hooks and an active style added. |
| `assets/tokens.css` | Light values applied only at `:root`, so a light sample inside a dark page stayed dark. | The light block is `:root, [data-theme="light"]`. |
| `pages/brand/default` | The brand sheet's layout lived in the component kit. | It stays in `docs/mocks/assets/ui.css` as that page's own layout; mark sizes, the app icon and still pins moved into the system. |
| `assets/components.css` | Component tokens (`--btn-*`, `--toast-*`, `--dialog-*`, …) were declared at `:root` only, so a dark sample inside a light page kept the light values: in the side-by-side theme panels a primary button and a toast were drawn in the wrong theme. | They are declared at `:root, [data-theme]`, so they resolve again inside any themed scope. |
| `components/person-panel`, `components/button` (this system) | Both pages showed the prototype's “Message” button, which no mock has drawn. | Removed from both; the button page shows buttons the mocks draw. |
| `assets/components.css` | `.app-header--bare` and `.empty--left` are in no mock since the pages before a team and the pages that say one thing were redrawn. | Left in the stylesheet, undocumented; remove them when the mocks' kit drops them. |
| `assets/components.css` | The centred dialog's shadow was a raw `rgb(0 0 0 / .3)`, and the app's invite dialog copied it. | Token `--shadow-5`; both read it. |
| `assets/components.css` | The mocks' `.backdrop` is the night at 45% in both themes, as the prototype draws it, written with `--palette-night`; `--color-bg-backdrop`, which the app reads, is the night at 55% in light and black at 65% in dark. | Found while changing the palette and left as it is: it predates this change, and the palette keeps every alpha. |
| `pages/team/hundreds` | The line under a city's 50th teammate (`.city-section__more`) is styled and described in the mock's note, but no mock draws it. | Documented as a class on City section, without a specimen. |
| `pages/globe/selected`, `pages/moments/default` | The sport moment “Clásico Nacional” is drawn with a trophy on its moment card and its Moments row, and with the sport kind's own icon on the Globe's panel row. | Not resolved here. A kind has one icon; Iconography lists the kind's own. |
| `pages/offices/after-hours` (dark) | The ring that tells “Closing soon” from Open is the light sun round a brighter sun dot: 1.1:1 against the dot (3.75:1 in light), so in dark it reads as a larger dot, not a ring. | Not resolved here; it is the mocks' look. The words carry the status (WCAG 1.4.1 is met), and the ring holds 9.45:1 against the card. A darker ring in dark, or a gap between dot and ring, is for the mock to decide. |
| `dialogs/add-office/choosing-city` | The cities are a list of buttons that Tab reaches one by one; the mock's note and L2-062 criterion 2 ask for the arrow keys and Enter, the combobox pattern that “Your city” on Join draws (`role="combobox"`, `aria-activedescendant`, a `role="listbox"` of options). | Not resolved; documented as the mock draws it, with the gap called out on [City search](components/city-search.html). |
| `pages/offices/*` | “Closed today” (L2-059) is in the mock's note and in no mock. | Documented with Closed's look and modifier (`office-status--closed`) until a mock draws it. |
| `pages/offices/fahrenheit-12-hour` | The 12-hour clock reads “10:05 am”, as L2-014 and every other mock do; L2-059 criterion 5 writes “10:05 AM” and “9:00 AM–5:30 PM weekdays”. | The mock is right; L2-059 was brought in line (journey 31). |
| `pages/offices/just-added` | Bologna's card carries a “New” badge (`badge badge--people`); L2-058 names only “HQ” and “Your office”, and nothing says when “New” goes. | Documented as drawn; for the requirement or the mock to settle. |
| `pages/offices/just-added` | The pending weather's placeholder sizes sat in the Mondino Admin section of `assets/components.css`. | Moved beside `.weather-now--pending`, unchanged. |
| `assets/components.css` | The form dialog's 528 px was a raw `33rem`; `.office__closures time` was a raw `5rem`. | Token `--layout-dialog-form-max`; `--space-20`. |

Drift between the Magic Patterns prototype and the mocks (a postal code on another teammate's panel, pin as text under 4.5:1, hairline input edges, a status shown by a dot alone, the prototype's “No Mondino account uses…” on Sign In, its plans and admins, and so on) was corrected when the mocks were written and is listed in [the mocks' README](../mocks/README.md).

Found while documenting and left as it is: a selected pin's ring (pin) is low in contrast against the globe's ocean. Selection does not depend on it: the pin is larger, lifted, shadowed and labelled, and exposes `aria-pressed`. The day ribbon's bars are ink at three-quarter strength; over every band they stay well above 3:1 in both themes.

Still open, carried from the mocks: what “Reset link” asks before it acts; what an emailed sign-in link shows once it has expired or been used; how a teammate who joined by invite link, and so gave no email, signs in again. None is documented here before its design exists.

## Verification

Run on 3 December 2026, after Offices was added:

| Check | Command | Result |
|---|---|---|
| Contrast, both themes | `python .claude/skills/extracting-design-systems/scripts/check_contrast.py docs/design-system/tokens/tokens.css --pairs docs/design-system/tokens/contrast-pairs.json` | 136 passed, 0 failed, 0 unresolved (68 pairs in each theme; 4 added, none removed, no minimum lowered) |
| Structure, sections, tokens-only colour, links | `python .claude/skills/extracting-design-systems/scripts/check_design_system.py docs/design-system` | 65 pages (44 components, 8 patterns), 0 errors, 0 warnings |
| Mocks, rendering through this system | `python .claude/skills/writing-html-mocks/scripts/check_mocks.py docs/mocks` | 33 screens, 148 mocks, 0 errors, 0 warnings |
| `tokens.json` | Generated again from `tokens.css` and compared | Identical; the only change from the last pass is `--layout-dialog-form-max` |
| Ids and ARIA references on the new pages | Every `id` unique on its page; every `aria-labelledby`, `aria-describedby` and `aria-controls` resolves | Passed |
| Pages in a browser | — | Not run in this pass: the browser sweeps run when a person asks. The last run, on 27 November 2026, covered the 59 pages before Offices. |

To regenerate `tokens.json` after changing a token:

```sh
python .claude/skills/extracting-design-systems/scripts/tokens_to_json.py docs/design-system/tokens/tokens.css
```
