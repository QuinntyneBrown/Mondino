// Acceptance Test
// Traces to: L2-038, L2-058
// Description: Offices is the tab between Team and Moments on every teammate screen, marked current on its own address, titled "Offices · Mondino"

import { expect, test } from '../fixtures/test';
import { NORTHWIND_OFFICES, northwindOffices } from '../fixtures/offices';
import { NORTHWIND_PINS, northwindPins } from '../fixtures/pins';
import { rememberTeam } from '../support/membership';

test.describe('Offices: in the header', () => {
  test.use({ webgl: false });

  test.beforeEach(async ({ api, page }) => {
    await rememberTeam(page);
    api.answer('GET', NORTHWIND_PINS, northwindPins());
    api.answer('GET', NORTHWIND_OFFICES, northwindOffices());
  });

  test('the "Offices" tab between Team and Moments opens Offices, marked current, and a reload keeps it', async ({
    appHeader,
    officesPage,
    page,
  }) => {
    // Given Sofia is on the Team screen
    await page.goto('/team');

    // Then the header offers Globe, Team, Offices and Moments, in that order
    await expect(appHeader.navigationLinks).toHaveText(['Globe', 'Team', 'Offices', 'Moments']);

    // When she chooses "Offices"
    await appHeader.link('Offices').click();

    // Then Offices is shown at its own address, headed "Offices", with its tab current
    await expect(page).toHaveURL('/offices');
    await expect(officesPage.title).toHaveText('Offices');
    await expect(appHeader.currentScreen).toHaveText('Offices');
    await expect(officesPage.officesLink).toHaveAttribute('aria-current', 'page');
    await expect(page).toHaveTitle('Offices · Mondino');

    // And a reload shows the same screen, and the back button returns to Team
    await page.reload();
    await expect(officesPage.title).toHaveText('Offices');
    await expect(appHeader.currentScreen).toHaveText('Offices');
    await page.goBack();
    await expect(page).toHaveURL('/team');
    await expect(appHeader.currentScreen).toHaveText('Team');
  });
});
