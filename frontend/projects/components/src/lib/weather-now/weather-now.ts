import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { WeatherNowView } from '@mondino/api';
import { WeatherIcon } from '../weather-icon/weather-icon';

/**
 * The weather in an office's city now (docs/design-system/components/weather-now, L2-060): the
 * condition's icon named by its word, in its night form at night, the temperature, "Feels 3°", the
 * wind and the humidity, each named for assistive technology. With no weather it says "Weather
 * unavailable for Toronto.". The city's name is data, rendered as text; it injects nothing.
 */
@Component({
  selector: 'mo-weather-now',
  imports: [WeatherIcon],
  templateUrl: './weather-now.html',
  styleUrl: './weather-now.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WeatherNow {
  /** The weather now, or null when the source has none. */
  readonly weather = input.required<WeatherNowView | null>();
  readonly cityName = input.required<string>();
}
