import type { ForecastDay, TemperatureUnit } from '@mondino/api';
import { localTime } from '../time/local-time';

const kilometresPerMile = 1.609344;

/**
 * A wind speed in the viewer's unit (L2-060): "24 km/h", or "15 mph" when they read temperatures
 * in °F (L2-019), rounded to a whole number.
 */
export function formatWind(kmh: number, unit: TemperatureUnit): string {
  return unit === 'fahrenheit'
    ? `${Math.round(kmh / kilometresPerMile) || 0} mph`
    : `${Math.round(kmh) || 0} km/h`;
}

/** A day of an office's forecast with its label: "Today", or its short weekday, "Tue". */
export interface LabelledForecastDay extends ForecastDay {
  readonly label: string;
}

const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/**
 * An office's days ahead from today in its own place (L2-060), at most five, each labelled. A
 * forecast read before midnight there and shown after it drops the day that has passed.
 */
export function forecastDays(
  days: readonly ForecastDay[],
  timeZoneId: string,
  now: number,
): LabelledForecastDay[] {
  const today = localTime(now, timeZoneId).date;
  return days
    .filter((day) => day.date >= today)
    .slice(0, 5)
    .map((day) => ({
      ...day,
      label: day.date === today ? 'Today' : weekdays[new Date(`${day.date}T12:00:00Z`).getUTCDay()],
    }));
}
