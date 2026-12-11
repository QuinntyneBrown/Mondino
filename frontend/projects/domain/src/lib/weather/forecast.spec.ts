// Traces to: L2-060, L2-019
import type { ForecastDay } from '@mondino/api';
import { forecastDays, formatWind } from './forecast';

describe('formatWind', () => {
  const cases: [number, 'celsius' | 'fahrenheit', string][] = [
    [24, 'celsius', '24 km/h'],
    [24, 'fahrenheit', '15 mph'],
    [6, 'fahrenheit', '4 mph'],
    [11, 'fahrenheit', '7 mph'],
    [23.6, 'celsius', '24 km/h'],
    [0, 'celsius', '0 km/h'],
    [0.4, 'fahrenheit', '0 mph'],
  ];
  for (const [kmh, unit, words] of cases) {
    it(`gives "${words}" for ${kmh} km/h in ${unit}`, () => {
      expect(formatWind(kmh, unit)).toBe(words);
    });
  }
});

describe('forecastDays', () => {
  const day = (date: string): ForecastDay => ({ date, condition: 'rain', highC: 9, lowC: 4 });
  const week = ['2025-10-27', '2025-10-28', '2025-10-29', '2025-10-30', '2025-10-31'].map(day);
  const at = (utc: string) => Date.parse(utc);

  it('labels today "Today" and the next four by their short weekday', () => {
    const days = forecastDays(week, 'America/Toronto', at('2025-10-27T14:05:00Z'));
    expect(days.map((d) => d.label)).toEqual(['Today', 'Tue', 'Wed', 'Thu', 'Fri']);
    expect(days[0]).toEqual({ ...week[0], label: 'Today' });
  });

  it('counts today in the office’s own place, not the viewer’s', () => {
    // 03:30 UTC on Tuesday is still Monday in Toronto
    const days = forecastDays(week, 'America/Toronto', at('2025-10-28T03:30:00Z'));
    expect(days.map((d) => d.label)).toEqual(['Today', 'Tue', 'Wed', 'Thu', 'Fri']);
  });

  it('drops a day that has passed in the office’s place, read before its midnight', () => {
    // 23:30 UTC on Monday is Tuesday in Rome
    const days = forecastDays(week, 'Europe/Rome', at('2025-10-27T23:30:00Z'));
    expect(days.map((d) => d.label)).toEqual(['Today', 'Wed', 'Thu', 'Fri']);
    expect(days[0].date).toBe('2025-10-28');
  });

  it('gives at most five days', () => {
    const days = forecastDays(
      [...week, day('2025-11-01')],
      'Europe/Rome',
      at('2025-10-27T14:05:00Z'),
    );
    expect(days.map((d) => d.label)).toEqual(['Today', 'Tue', 'Wed', 'Thu', 'Fri']);
  });

  it('gives none when every day has passed', () => {
    expect(forecastDays(week, 'Europe/Rome', at('2025-11-05T12:00:00Z'))).toEqual([]);
  });
});
