import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { ForecastDayView } from '@mondino/api';
import { WeatherIcon } from '../weather-icon/weather-icon';

/**
 * An office's days ahead (docs/design-system/components/forecast, L2-060): an ordered list of
 * today and the next four, each with its day, its condition's icon named by its word, and its high
 * and low, which assistive technology hears as "High 9°" and "Low 4°". With no forecast it says
 * "No forecast for Toronto right now. We’ll try again on the hour.". The city's name is data,
 * rendered as text; it injects nothing.
 */
@Component({
  selector: 'mo-forecast',
  imports: [WeatherIcon],
  templateUrl: './forecast.html',
  styleUrl: './forecast.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Forecast {
  /** The days from today, or null when the source has none. */
  readonly days = input.required<readonly ForecastDayView[] | null>();
  readonly cityName = input.required<string>();
}
