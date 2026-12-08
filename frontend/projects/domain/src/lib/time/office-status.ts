import type { ClockFormat, Office, OfficeClosure, OfficeStatus } from '@mondino/api';
import { formatTime, localTime } from './local-time';

/** An office's opening hours, Monday to Friday, in its own time, as the backend gives them: "09:00". */
export type OfficeHours = Pick<Office, 'opensAt' | 'closesAt'>;

/** "17:30" as its hour and minute. */
function clockOf(text: string): { hour: number; minute: number } {
  const [hour, minute] = text.split(':').map(Number);
  return { hour, minute };
}

const minutesOf = (time: { hour: number; minute: number }) => time.hour * 60 + time.minute;

/**
 * Whether an office's doors are open at `now`, in its own time (L2-059): "Closed today" when a
 * holiday from its calendar falls on its own date today, whatever the hour; "Closed" on a Saturday
 * or Sunday, before it opens or from the minute it closes; "Closing soon" in the hour before it
 * closes; "Open" otherwise. A local event closes nothing. The time zone's rule for that date, its
 * daylight saving with it, comes from `localTime`.
 */
export function officeStatus(
  hours: OfficeHours,
  closures: readonly OfficeClosure[],
  timeZoneId: string,
  now: number,
): OfficeStatus {
  const time = localTime(now, timeZoneId);
  if (closures.some((closure) => closure.kind === 'holiday' && closure.date === time.date))
    return 'closed-today';
  if (time.weekday === 'saturday' || time.weekday === 'sunday') return 'closed';
  const minute = minutesOf(time);
  const opens = minutesOf(clockOf(hours.opensAt));
  const closes = minutesOf(clockOf(hours.closesAt));
  if (minute < opens || minute >= closes) return 'closed';
  return minute >= closes - 60 ? 'closing-soon' : 'open';
}

/** An office status in words; its dot only repeats them (L2-041). */
export const OFFICE_STATUS_NAMES: Readonly<Record<OfficeStatus, string>> = {
  open: 'Open',
  'closing-soon': 'Closing soon',
  closed: 'Closed',
  'closed-today': 'Closed today',
};

/** An office's hours on the viewer's clock: "09:00–17:30 weekdays", or "9:00 am–5:30 pm weekdays". */
export function officeHoursLabel(hours: OfficeHours, format: ClockFormat): string {
  return `${formatTime(clockOf(hours.opensAt), format)}–${formatTime(clockOf(hours.closesAt), format)} weekdays`;
}
