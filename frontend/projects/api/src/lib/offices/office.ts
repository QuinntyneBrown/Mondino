import { InjectionToken } from '@angular/core';

/**
 * A teammate on an office's card: their id, name, initials and colour, and nothing more: no postal
 * code, no email and no position (L2-058, L2-007).
 */
export interface OfficeTeammate {
  readonly teammateId: string;
  readonly name: string;
  readonly initials: string;
  /** A teammate colour of the palette: `teammate-1` to `teammate-13`. */
  readonly colour: string;
}

/** An office's city: its name, region, country and IANA time zone, and never a position. */
export interface OfficeCity {
  readonly cityName: string;
  readonly region: string | null;
  /** ISO 3166-1 alpha-2: "IT". */
  readonly countryCode: string;
  readonly timeZoneId: string;
}

/**
 * A closure or local event at an office (L2-061): a holiday closes it, a local event never does.
 * Its title and detail come from a calendar and are rendered as text. The backend answers none
 * until the calendars fill them (journey 35).
 */
export interface OfficeClosure {
  readonly kind: 'holiday' | 'local-event';
  readonly title: string;
  readonly detail: string;
  /** The date in the office's own place: "2025-12-08". */
  readonly date: string;
}

/**
 * Whether an office's doors are open now, in its own time (L2-059): "Open", "Closing soon" in
 * its last hour, "Closed" outside its hours or on a weekend, "Closed today" on a holiday.
 */
export type OfficeStatus = 'open' | 'closing-soon' | 'closed' | 'closed-today';

/**
 * An office as its team sees it (L2-058): who and where. Its name and street address are what a
 * teammate typed, rendered as text. Its hours are in its own time, `"09:00"`; it carries its
 * city's time zone and its closures, and no local time or status, which the browser works out
 * (L2-059).
 */
export interface Office {
  readonly id: string;
  readonly name: string;
  readonly streetAddress: string;
  readonly city: OfficeCity;
  readonly desks: number;
  readonly opensAt: string;
  readonly closesAt: string;
  /** The team's headquarters, "HQ", as the backend gives it. */
  readonly isHeadquarters: boolean;
  /** The office the viewer works from, "Your office", as the backend gives it. */
  readonly isViewers: boolean;
  /** The teammates who work from it: the viewer first, then in the order they joined. */
  readonly teammates: readonly OfficeTeammate[];
  /** Its closures and local events from today, by date. */
  readonly closures: readonly OfficeClosure[];
}

/** The team's offices in the order they were added, and how many teammates work from one. */
export interface Offices {
  readonly offices: readonly Office[];
  readonly inOfficeCount: number;
}

/** The team's offices. A refusal is an `ApiError`. */
export interface OfficesApi {
  /** The team's offices. Refused with 401 when the session has ended, 404 for another team (L2-063). */
  getOffices(teamId: string, signal: AbortSignal): Promise<Offices>;
}

export const OFFICES_API = new InjectionToken<OfficesApi>('OfficesApi');
