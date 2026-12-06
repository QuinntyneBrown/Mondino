// Acceptance Test
// Traces to: L2-058, L2-007
// Description: Offices lists the team's offices in the order they were added, counted above the cards, each card saying who and where

import { expect, test } from '../fixtures/test';
import { MILAN, NORTHWIND_OFFICES, northwindOffices } from '../fixtures/offices';
import { NORTHWIND_PINS, northwindPins } from '../fixtures/pins';
import { mockText } from '../support/mocks';
import { rememberTeam } from '../support/membership';

test.describe('Offices: the list', () => {
  test.use({ webgl: false });

  test.beforeEach(async ({ api, page }) => {
    await rememberTeam(page);
    api.answer('GET', NORTHWIND_PINS, northwindPins());
  });

  test('the heading counts the offices and the teammates who work from one, as pages/offices/default', async ({
    api,
    officesPage,
  }) => {
    // Given Northwind's three offices, with nine teammates who work from one of them
    api.answer('GET', NORTHWIND_OFFICES, northwindOffices());
    await officesPage.open();

    // Then the heading is "Offices", and under it the mock's count
    await expect(officesPage.title).toHaveText('Offices');
    await expect(officesPage.lead).toHaveText(
      mockText('pages/offices/default.html', 'page__lead')!,
    );
    await expect(officesPage.lead).toHaveText(
      '3 offices · 9 teammates work from one · the rest are remote',
    );
  });

  test('with one office and one teammate in it, both are counted in the singular', async ({
    api,
    officesPage,
  }) => {
    // Given Northwind works from Milan alone, where only Sofia works
    api.answer(
      'GET',
      NORTHWIND_OFFICES,
      northwindOffices([{ ...MILAN, teammates: MILAN.teammates.slice(0, 1) }]),
    );
    await officesPage.open();

    // Then "1 office" and "1 teammate"
    await expect(officesPage.lead).toHaveText(
      '1 office · 1 teammate works from one · the rest are remote',
    );
  });
});
