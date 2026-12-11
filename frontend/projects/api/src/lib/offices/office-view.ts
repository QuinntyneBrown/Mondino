import type { WeatherCondition } from '../weather/weather';
import type { OfficeStatus, OfficeTeammate } from './office';

/** A teammate on an office's card, with the address of the Globe with their pin selected. */
export interface OfficeTeammateView extends OfficeTeammate {
  readonly address: string;
}

/** An office's weather now as its card draws it, in the viewer's unit (L2-060). */
export interface WeatherNowView {
  readonly condition: WeatherCondition;
  /** Night in the office's city: a clear or partly cloudy sky takes its night icon. */
  readonly night: boolean;
  /** "7°", or "45°" in °F. */
  readonly degrees: string;
  /** "Feels 3°". */
  readonly feels: string;
  /** "24 km/h", or "15 mph" in °F. */
  readonly wind: string;
  /** "86%". */
  readonly humidity: string;
}

/** A day of an office's forecast as its card draws it: "Today" or "Tue", its condition, "9°" and "4°". */
export interface ForecastDayView {
  readonly date: string;
  readonly day: string;
  readonly condition: WeatherCondition;
  readonly high: string;
  readonly low: string;
}

/**
 * An office's sky (L2-060): its weather now, sunrise and sunset on the viewer's clock in the
 * office's own time, and its days from today; or unavailable, when the source has nothing.
 */
export type OfficeSkyView =
  | {
      readonly state: 'available';
      readonly now: WeatherNowView;
      /** "07:52", or "7:52 am". */
      readonly sunrise: string;
      readonly sunset: string;
      readonly days: readonly ForecastDayView[];
    }
  | { readonly state: 'unavailable' };

/**
 * One office as its card draws it (view-offices): who and where. The page builds it from an
 * `Office` each minute of the shared clock; the card renders it and injects nothing. Its closures
 * join with journey 35.
 */
export interface OfficeView {
  readonly id: string;
  readonly name: string;
  readonly streetAddress: string;
  readonly isHeadquarters: boolean;
  readonly isViewers: boolean;
  readonly teammates: readonly OfficeTeammateView[];
  /** "4 teammates · 40 desks", or "No one works from Bologna yet · 12 desks". */
  readonly count: string;
  /** Its local time on the viewer's clock: "10:05", or "10:05 am" (L2-059). */
  readonly time: string;
  /** Its day and offset: "Monday 27 Oct · 5h behind you", or "Monday 27 Oct · same time as you". */
  readonly day: string;
  /** Whether its doors are open now, in its own time. */
  readonly status: OfficeStatus;
  /** Its hours on the viewer's clock: "09:00–17:30 weekdays". */
  readonly hours: string;
  /** Its city's name, as its sky names it: "Weather unavailable for Toronto.". Data, rendered as text. */
  readonly cityName: string;
  /** The weather in its city now and the days ahead. */
  readonly sky: OfficeSkyView;
}
