// Acceptance Test
// Traces to: L2-059, L2-014, L2-016, L2-033, L2-041, L2-047
// Description: Each office's card gives its local time, its day and offset, whether it is open in words with a dot, and its hours, following the one shared clock with no reload

import type { Page } from '@playwright/test';
import { expect, test } from '../fixtures/test';
import { MILAN, NORTHWIND_OFFICES, northwindOffices, ROME, TORONTO } from '../fixtures/offices';
import type { OfficeClosureJson } from '../fixtures/offices';
import { NORTHWIND_PINS, northwindPins } from '../fixtures/pins';
import { SOFIA_SETTINGS } from '../fixtures/profile';
import { mockOfficeTimes } from '../support/mocks';
import { rememberTeam } from '../support/membership';

/** Leaves the screen open until the time given, then lets a second pass. */
async function leaveOpenUntil(page: Page, time: string): Promise<void> {
  await page.clock.pauseAt(new Date(time));
  await page.clock.runFor(1_000);
}

/** Immacolata, a holiday on Milan's and Rome's calendars on Monday 8 December 2025. */
const IMMACOLATA: OfficeClosureJson = {
  kind: 'holiday',
  title: 'Immacolata',
  detail: 'Feast of the Immaculate Conception',
  date: '2025-12-08',
};

test.describe('Offices: each office’s time and whether it is open', () => {
  test.use({ webgl: false });

  test.beforeEach(async ({ api, page }) => {
    await rememberTeam(page);
    api.answer('GET', NORTHWIND_PINS, northwindPins());
  });

  test('at 14:05 UTC each card reads its time, day, offset, status and hours, as pages/offices/default', async ({
    api,
    officesPage,
  }) => {
    // Given Sofia in Milan, and Northwind's offices in Toronto, Milan and Rome
    api.answer('GET', NORTHWIND_OFFICES, northwindOffices());
    await officesPage.open();

    // Then every card's second column is the mock's
    await expect
      .poll(() => officesPage.times())
      .toEqual(mockOfficeTimes('pages/offices/default.html'));
    const toronto = officesPage.card('Toronto');
    await expect(officesPage.clock(toronto)).toHaveText('10:05');
    await expect(officesPage.day(toronto)).toHaveText('Monday 27 Oct · 5h behind you');
    await expect(officesPage.status(toronto)).toHaveText('Open');
    await expect(officesPage.hours(toronto)).toHaveText('09:00–17:30 weekdays');
    await expect(officesPage.day(officesPage.card('Rome'))).toHaveText(
      'Monday 27 Oct · same time as you',
    );
  });

  test('at 20:45 UTC Toronto is closing soon, told by a ring, and Milan and Rome closed, as pages/offices/after-hours', async ({
    api,
    officesPage,
    page,
  }) => {
    // Given the same Monday at 20:45 UTC
    api.answer('GET', NORTHWIND_OFFICES, northwindOffices());
    await page.clock.setSystemTime(new Date('2025-10-27T20:45:00Z'));
    await officesPage.open();

    // Then the cards are the mock's: Toronto, at 16:45, "Closing soon"; Milan and Rome "Closed"
    await expect
      .poll(() => officesPage.times())
      .toEqual(mockOfficeTimes('pages/offices/after-hours.html'));

    // And "Closing soon" is told from "Open" by more than colour: a ring round its dot (L2-041)
    const ring = await officesPage
      .status(officesPage.card('Toronto'))
      .evaluate((status) => getComputedStyle(status, '::before').boxShadow);
    expect(ring).not.toBe('none');
  });

  test('when the shared clock passes 17:30 in Toronto, its card turns "Closed" with no reload', async ({
    api,
    officesPage,
    page,
  }) => {
    // Given Toronto at 17:29 on the Monday, its last minute open
    api.answer('GET', NORTHWIND_OFFICES, northwindOffices());
    await page.clock.setSystemTime(new Date('2025-10-27T21:29:00Z'));
    await officesPage.open();
    const toronto = officesPage.card('Toronto');
    await expect(officesPage.clock(toronto)).toHaveText('17:29');
    await expect(officesPage.status(toronto)).toHaveText('Closing soon');
    await page.evaluate(() => ((window as unknown as { stayed: boolean }).stayed = true));

    // When the screen is left open until 17:30 there
    await leaveOpenUntil(page, '2025-10-27T21:30:00Z');

    // Then its time and status have changed, on the same page
    await expect(officesPage.clock(toronto)).toHaveText('17:30');
    await expect(officesPage.status(toronto)).toHaveText('Closed');
    expect(await page.evaluate(() => (window as unknown as { stayed?: boolean }).stayed)).toBe(
      true,
    );
  });

  test('on the 12-hour clock the time and hours read "10:05 am" and "9:00 am–5:30 pm weekdays", as pages/offices/fahrenheit-12-hour', async ({
    api,
    officesPage,
  }) => {
    // Given Sofia reads times on the 12-hour clock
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

    // Then each card's time and hours are the mock's
    await expect
      .poll(() => officesPage.times())
      .toEqual(mockOfficeTimes('pages/offices/fahrenheit-12-hour.html'));
    const toronto = officesPage.card('Toronto');
    await expect(officesPage.clock(toronto)).toHaveText('10:05 am');
    await expect(officesPage.hours(toronto)).toHaveText('9:00 am–5:30 pm weekdays');
  });

  test('on a holiday from its calendar an office reads "Closed today", as pages/offices/closed-today', async ({
    api,
    officesPage,
    page,
  }) => {
    // Given Monday 8 December 2025 at 14:05 UTC, Immacolata on Milan's and Rome's calendars
    api.answer(
      'GET',
      NORTHWIND_OFFICES,
      northwindOffices([
        TORONTO,
        { ...MILAN, closures: [IMMACOLATA] },
        { ...ROME, closures: [IMMACOLATA] },
      ]),
    );
    await page.clock.setSystemTime(new Date('2025-12-08T14:05:00Z'));
    await officesPage.open();

    // Then Milan and Rome read "Closed today" at 15:05, and Toronto, 6h behind now, is open
    await expect
      .poll(() => officesPage.times())
      .toEqual(mockOfficeTimes('pages/offices/closed-today.html'));
    await expect(officesPage.status(officesPage.card('Milan'))).toHaveText('Closed today');
    await expect(officesPage.day(officesPage.card('Toronto'))).toHaveText(
      'Monday 8 Dec · 6h behind you',
    );
  });
});
