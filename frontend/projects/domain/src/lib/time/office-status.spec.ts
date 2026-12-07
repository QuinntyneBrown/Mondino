import type { OfficeClosure } from '@mondino/api';
import { OFFICE_STATUS_NAMES, officeHoursLabel, officeStatus } from './office-status';

const toronto = { opensAt: '09:00', closesAt: '17:30' };
const milan = { opensAt: '09:00', closesAt: '18:00' };
const at = (iso: string) => Date.parse(iso);
const holiday = (date: string): OfficeClosure => ({
  kind: 'holiday',
  title: 'Immacolata',
  detail: 'Feast of the Immaculate Conception',
  date,
});
const localEvent = (date: string): OfficeClosure => ({
  kind: 'local-event',
  title: 'Santa Claus Parade',
  detail: 'King St W closed to traffic from 11:00',
  date,
});

describe('officeStatus', () => {
  // One case per row of L2-059's table, in Toronto (09:00–17:30) on Monday 27 October 2025,
  // when Toronto is on daylight time (UTC−4)
  const rows: [string, string, string][] = [
    ['08:59, before it opens', '2025-10-27T12:59:00Z', 'Closed'],
    ['09:00, the minute it opens', '2025-10-27T13:00:00Z', 'Open'],
    ['10:05, the cast’s now', '2025-10-27T14:05:00Z', 'Open'],
    ['16:29, the minute before its last hour', '2025-10-27T20:29:00Z', 'Open'],
    ['16:30, its last hour', '2025-10-27T20:30:00Z', 'Closing soon'],
    ['16:45, its last hour', '2025-10-27T20:45:00Z', 'Closing soon'],
    ['17:29, its last minute', '2025-10-27T21:29:00Z', 'Closing soon'],
    ['17:30, the minute it closes', '2025-10-27T21:30:00Z', 'Closed'],
    ['23:00, the evening', '2025-10-28T03:00:00Z', 'Closed'],
    ['Saturday 1 Nov at 12:00', '2025-11-01T16:00:00Z', 'Closed'],
    ['Sunday 2 Nov at 12:00', '2025-11-02T17:00:00Z', 'Closed'],
  ];
  for (const [when, iso, words] of rows)
    it(`gives "${words}" at ${when}`, () =>
      expect(OFFICE_STATUS_NAMES[officeStatus(toronto, [], 'America/Toronto', at(iso))]).toBe(
        words,
      ));

  it('gives "Closed today" at every hour of a holiday on the office’s own date', () => {
    // Milan on Immacolata, Monday 8 December 2025 (UTC+1): 07:00, 10:00, 17:30 and 20:00 there
    for (const iso of [
      '2025-12-08T06:00:00Z',
      '2025-12-08T09:00:00Z',
      '2025-12-08T16:30:00Z',
      '2025-12-08T19:00:00Z',
    ])
      expect(officeStatus(milan, [holiday('2025-12-08')], 'Europe/Rome', at(iso))).toBe(
        'closed-today',
      );
  });

  it('gives "Closed today" on a holiday that falls on a weekend', () => {
    // Sant’Ambrogio, Sunday 7 December 2025, at noon in Milan
    expect(
      officeStatus(milan, [holiday('2025-12-07')], 'Europe/Rome', at('2025-12-07T11:00:00Z')),
    ).toBe('closed-today');
  });

  it('takes "today" from the office’s own date, not the viewer’s or UTC’s', () => {
    // 02:00 UTC on 9 December is still 21:00 on 8 December in Toronto: its holiday is tomorrow
    const boxing = [holiday('2025-12-09')];
    expect(officeStatus(toronto, boxing, 'America/Toronto', at('2025-12-09T02:00:00Z'))).toBe(
      'closed',
    );
    // 15:00 UTC on 9 December is 10:00 there: the holiday is today
    expect(officeStatus(toronto, boxing, 'America/Toronto', at('2025-12-09T15:00:00Z'))).toBe(
      'closed-today',
    );
  });

  it('is not closed by a holiday on another day', () => {
    expect(
      officeStatus(milan, [holiday('2025-12-09')], 'Europe/Rome', at('2025-12-08T09:00:00Z')),
    ).toBe('open');
  });

  it('is not closed by a local event today', () => {
    expect(
      officeStatus(
        toronto,
        [localEvent('2025-11-24')],
        'America/Toronto',
        at('2025-11-24T15:00:00Z'),
      ),
    ).toBe('open');
  });

  it('follows Toronto’s time zone across its change from daylight time on 2 November 2025', () => {
    // 13:30 UTC is 09:30 on Monday 27 October (UTC−4), and 08:30 on Monday 3 November (UTC−5)
    expect(officeStatus(toronto, [], 'America/Toronto', at('2025-10-27T13:30:00Z'))).toBe('open');
    expect(officeStatus(toronto, [], 'America/Toronto', at('2025-11-03T13:30:00Z'))).toBe('closed');
    // 21:00 UTC is 17:00 on the 27th, closing soon, and 16:00 on 3 November, open
    expect(officeStatus(toronto, [], 'America/Toronto', at('2025-10-27T21:00:00Z'))).toBe(
      'closing-soon',
    );
    expect(officeStatus(toronto, [], 'America/Toronto', at('2025-11-03T21:00:00Z'))).toBe('open');
  });
});

describe('OFFICE_STATUS_NAMES', () => {
  it('names each status in words', () =>
    expect(OFFICE_STATUS_NAMES).toEqual({
      open: 'Open',
      'closing-soon': 'Closing soon',
      closed: 'Closed',
      'closed-today': 'Closed today',
    }));
});

describe('officeHoursLabel', () => {
  const rows: [{ opensAt: string; closesAt: string }, '24-hour' | '12-hour', string][] = [
    [toronto, '24-hour', '09:00–17:30 weekdays'],
    [toronto, '12-hour', '9:00 am–5:30 pm weekdays'],
    [milan, '24-hour', '09:00–18:00 weekdays'],
    [milan, '12-hour', '9:00 am–6:00 pm weekdays'],
    [{ opensAt: '07:30', closesAt: '20:00' }, '12-hour', '7:30 am–8:00 pm weekdays'],
  ];
  for (const [hours, format, label] of rows)
    it(`reads "${label}" on the ${format} clock`, () =>
      expect(officeHoursLabel(hours, format)).toBe(label));
});
