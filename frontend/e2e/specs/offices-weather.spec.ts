// Acceptance Test
// Traces to: L2-060, L2-018, L2-019, L2-033, L2-049
// Description: Each office's card gives the weather in its city now, sunrise and sunset in its own time and five days ahead, in the viewer's unit and clock, with the night icon at night; when the source has nothing, it says so and still shows the office's time and status

import { expect, test } from '../fixtures/test';
import {
  MILAN,
  NORTHWIND_OFFICES,
  northwindOffices,
  ROME,
  TORONTO,
  withoutWeather,
} from '../fixtures/offices';
import { NORTHWIND_PINS, northwindPins } from '../fixtures/pins';
import { SOFIA_SETTINGS } from '../fixtures/profile';
import { mockOfficeSkies, mockOfficeTimes } from '../support/mocks';
import { rememberTeam } from '../support/membership';

test.describe('Offices: each office’s weather and the days ahead', () => {
  test.use({ webgl: false });

  test.beforeEach(async ({ api, page }) => {
    await rememberTeam(page);
    api.answer('GET', NORTHWIND_PINS, northwindPins());
  });

  test('in °C each card reads its weather now, sunrise, sunset and five days, as pages/offices/default', async ({
    api,
    officesPage,
  }) => {
    // Given the weather source reports rain, 7 °C, feeling like 3 °C, 24 km/h and 86% in Toronto
    api.answer('GET', NORTHWIND_OFFICES, northwindOffices());
    await officesPage.open();

    // Then every card's sky is the mock's
    await expect
      .poll(() => officesPage.skies())
      .toEqual(mockOfficeSkies('pages/offices/default.html'));

    // And Toronto reads "7°", the rain icon named "Rainy", "Feels 3°", "24 km/h" and "86%"
    const toronto = officesPage.card('Toronto');
    const now = officesPage.weatherNow(toronto);
    await expect(officesPage.weatherIcon(toronto, 'Rainy')).toBeVisible();
    await expect(now).toContainText('7°');
    await expect(now).toContainText('Feels 3°');
    await expect(now).toContainText('24 km/h');
    await expect(now).toContainText('86%');
    await expect(officesPage.sun(toronto)).toHaveText(/Sunrise 07:52\s*Sunset 18:12/);

    // And its five days are Today, Tue, Wed, Thu and Fri, each high and low read as "High 9°", "Low 4°"
    await expect(officesPage.forecastDayNames(toronto)).toHaveText([
      'Today',
      'Tue',
      'Wed',
      'Thu',
      'Fri',
    ]);
    const today = officesPage.forecastDays(toronto).first();
    await expect(officesPage.dayIcon(today, 'Rainy')).toBeVisible();
    await expect(officesPage.dayHigh(today)).toHaveText('High 9°');
    await expect(officesPage.dayLow(today)).toHaveText('Low 4°');
  });

  test('in °F on a 12-hour clock a card reads "45°", "Feels 37°", "15 mph" and "Sunrise 7:52 am", as pages/offices/fahrenheit-12-hour', async ({
    api,
    officesPage,
  }) => {
    // Given Sofia reads temperatures in °F and times on the 12-hour clock
    api.answer('GET', NORTHWIND_PINS, {
      json: {
        ...(northwindPins().json as object),
        viewerSettings: {
          ...SOFIA_SETTINGS,
          temperatureUnit: 'fahrenheit',
          clockFormat: '12-hour',
        },
      },
    });
    api.answer('GET', NORTHWIND_OFFICES, northwindOffices());
    await officesPage.open();

    // Then every card's sky is the mock's
    await expect
      .poll(() => officesPage.skies())
      .toEqual(mockOfficeSkies('pages/offices/fahrenheit-12-hour.html'));
    const now = officesPage.weatherNow(officesPage.card('Toronto'));
    await expect(now).toContainText('45°');
    await expect(now).toContainText('Feels 37°');
    await expect(now).toContainText('15 mph');
  });

  test('at night in Rome its partly cloudy sky takes the night icon, and the days keep theirs, as pages/offices/night', async ({
    api,
    officesPage,
    page,
  }) => {
    // Given the same Monday at 22:05 UTC, 23:05 in Milan and Rome
    api.answer('GET', NORTHWIND_OFFICES, northwindOffices());
    await page.clock.setSystemTime(new Date('2025-10-27T22:05:00Z'));
    await officesPage.open();

    // Then every card's time and sky are the mock's: Rome's weather now is drawn with the moon
    await expect
      .poll(() => officesPage.times())
      .toEqual(mockOfficeTimes('pages/offices/night.html'));
    await expect
      .poll(() => officesPage.skies())
      .toEqual(mockOfficeSkies('pages/offices/night.html'));
    await expect(officesPage.weatherIcon(officesPage.card('Rome'), 'Partly cloudy')).toBeVisible();
  });

  test('when the source has nothing, each card says so, leaves out sunrise and sunset, and keeps its time and status, as pages/offices/weather-unavailable', async ({
    api,
    officesPage,
  }) => {
    // Given the weather source is failing and nothing is cached for any office's city
    api.answer(
      'GET',
      NORTHWIND_OFFICES,
      northwindOffices([withoutWeather(TORONTO), withoutWeather(MILAN), withoutWeather(ROME)]),
    );
    await officesPage.open();

    // Then each card says its weather and forecast are unavailable, with no sunrise or sunset
    await expect
      .poll(() => officesPage.skies())
      .toEqual(mockOfficeSkies('pages/offices/weather-unavailable.html'));
    const toronto = officesPage.card('Toronto');
    await expect(officesPage.weatherNote(toronto)).toHaveText('Weather unavailable for Toronto.');
    await expect(officesPage.forecastNote(toronto)).toHaveText(
      'No forecast for Toronto right now. We’ll try again on the hour.',
    );
    await expect(officesPage.sun(toronto)).toHaveCount(0);

    // And each card's time, day, status and hours are there as ever
    await expect
      .poll(() => officesPage.times())
      .toEqual(mockOfficeTimes('pages/offices/weather-unavailable.html'));
  });
});
