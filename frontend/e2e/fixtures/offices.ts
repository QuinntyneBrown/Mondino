import type { Answer } from './api';
import { idOf } from './pins';
import { NORTHWIND_MEMBERSHIP } from '../support/membership';

/** Where Offices reads Northwind's offices. */
export const NORTHWIND_OFFICES = `/api/teams/${NORTHWIND_MEMBERSHIP.teamId}/offices`;

export interface OfficeTeammateJson {
  teammateId: string;
  name: string;
  initials: string;
  colour: string;
}

/** A closure or local event at an office, in the office's own date (L2-061). */
export interface OfficeClosureJson {
  kind: 'holiday' | 'local-event';
  title: string;
  detail: string;
  date: string;
}

export interface OfficeJson {
  id: string;
  name: string;
  streetAddress: string;
  city: { cityName: string; region: string | null; countryCode: string; timeZoneId: string };
  desks: number;
  opensAt: string;
  closesAt: string;
  isHeadquarters: boolean;
  isViewers: boolean;
  teammates: OfficeTeammateJson[];
  closures: OfficeClosureJson[];
}

export interface OfficesJson {
  offices: OfficeJson[];
  inOfficeCount: number;
}

/**
 * A teammate on an office's card, by name, initials and colour only (L2-058). Sofia's and Luca's
 * ids are those of `pins.ts`; the seven who are not among the thirteen pins have ids of their own
 * (docs/adr/0032).
 */
function teammate(name: string, colour: string, id?: string): OfficeTeammateJson {
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('');
  return { teammateId: id ?? idOf(name), name, initials, colour };
}

const officeTeammateId = (n: number) => `00000000-0000-4000-9000-${String(n).padStart(12, '0')}`;

/** The seven teammates of the Offices cast who are not among the thirteen pins, by name. */
export const OFFICE_ONLY_TEAMMATES: Record<string, string> = {
  'Ethan Clarke': officeTeammateId(1),
  'Maya Singh': officeTeammateId(2),
  'Olivia Tremblay': officeTeammateId(3),
  'Daniel Okoro': officeTeammateId(4),
  'Giulia Romano': officeTeammateId(5),
  'Marco Conti': officeTeammateId(6),
  'Chiara De Luca': officeTeammateId(7),
};

const only = (name: string, colour: string) => teammate(name, colour, OFFICE_ONLY_TEAMMATES[name]);

/** The cast's offices (docs/mocks/README.md, L2-058): Toronto, the HQ; Milan, Sofia's; Rome. */
export const TORONTO: OfficeJson = {
  id: 'a1000000-0000-4000-8000-000000000001',
  name: 'Toronto',
  streetAddress: '200 Wellington St W, Floor 9, Toronto, ON M5V 3C7',
  city: {
    cityName: 'Toronto',
    region: 'Ontario',
    countryCode: 'CA',
    timeZoneId: 'America/Toronto',
  },
  desks: 40,
  opensAt: '09:00',
  closesAt: '17:30',
  isHeadquarters: true,
  isViewers: false,
  teammates: [
    only('Ethan Clarke', 'teammate-4'),
    only('Maya Singh', 'teammate-6'),
    only('Olivia Tremblay', 'teammate-8'),
    only('Daniel Okoro', 'teammate-10'),
  ],
  closures: [],
};

export const MILAN: OfficeJson = {
  id: 'a1000000-0000-4000-8000-000000000002',
  name: 'Milan',
  streetAddress: 'Via Tortona 31, 20144 Milano MI',
  city: { cityName: 'Milan', region: 'Lombardy', countryCode: 'IT', timeZoneId: 'Europe/Rome' },
  desks: 16,
  opensAt: '09:00',
  closesAt: '18:00',
  isHeadquarters: false,
  isViewers: true,
  teammates: [
    teammate('Sofia Bianchi', 'teammate-1'),
    teammate('Luca Ferri', 'teammate-13'),
    only('Giulia Romano', 'teammate-7'),
  ],
  closures: [],
};

export const ROME: OfficeJson = {
  id: 'a1000000-0000-4000-8000-000000000003',
  name: 'Rome',
  streetAddress: 'Via del Corso 184, 00187 Roma RM',
  city: { cityName: 'Rome', region: 'Lazio', countryCode: 'IT', timeZoneId: 'Europe/Rome' },
  desks: 10,
  opensAt: '09:00',
  closesAt: '18:00',
  isHeadquarters: false,
  isViewers: false,
  teammates: [only('Marco Conti', 'teammate-3'), only('Chiara De Luca', 'teammate-11')],
  closures: [],
};

/** An office no teammate works from (L2-058 criterion 6). */
export const BOLOGNA: OfficeJson = {
  id: 'a1000000-0000-4000-8000-000000000004',
  name: 'Bologna',
  streetAddress: 'Via dell’Indipendenza 8, 40121 Bologna BO',
  city: {
    cityName: 'Bologna',
    region: 'Emilia-Romagna',
    countryCode: 'IT',
    timeZoneId: 'Europe/Rome',
  },
  desks: 12,
  opensAt: '09:00',
  closesAt: '18:00',
  isHeadquarters: false,
  isViewers: false,
  teammates: [],
  closures: [],
};

/** Northwind's offices as the backend answers them: the cast's three unless others are given. */
export function northwindOffices(offices: OfficeJson[] = [TORONTO, MILAN, ROME]): Answer {
  const inOfficeCount = offices.reduce((count, office) => count + office.teammates.length, 0);
  return { json: { offices, inOfficeCount } satisfies OfficesJson };
}

/** A team with no office (offices/empty). */
export const NO_OFFICES: Answer = northwindOffices([]);
