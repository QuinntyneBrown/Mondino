// Acceptance Test
// Traces to: L2-058, L2-063, L2-038, L2-025, L2-054
// Description: Offices while it loads, when it fails, with no office yet, and its header's "Invite teammate"

import { expect, test } from '../fixtures/test';
import { NORTHWIND_OFFICES, NO_OFFICES, northwindOffices } from '../fixtures/offices';
import { NORTHWIND_PINS, northwindPins } from '../fixtures/pins';
import { mockText } from '../support/mocks';
import { rememberTeam } from '../support/membership';

test.describe('Offices: its states', () => {
  test.use({ webgl: false });

  test.beforeEach(async ({ api, page }) => {
    await rememberTeam(page);
    api.answer('GET', NORTHWIND_PINS, northwindPins());
  });

  test('while the offices are read it shows three placeholder cards, and when they fail "Try again" reads them again', async ({
    api,
    officesPage,
    page,
  }) => {
    // Given the offices have not come back yet
    const offices = api.hold('GET', NORTHWIND_OFFICES);
    await officesPage.open();

    // Then the screen is headed, busy, shows three placeholder cards and announces
    // "Loading offices…" (offices/loading)
    await expect(officesPage.title).toHaveText('Offices');
    await expect(officesPage.main).toHaveAttribute('aria-busy', 'true');
    await expect(officesPage.loadingCards).toHaveCount(3);
    await expect(officesPage.loadingAnnouncement).toHaveText('Loading offices…');

    // When Mondino does not answer, the screen is offices/error, and the header stays
    offices.release({ unanswered: true });
    await expect(officesPage.errorTitle).toHaveText(
      mockText('pages/offices/error.html', 'empty__title')!,
    );
    await expect(officesPage.errorTitle).toHaveRole('heading', { level: 1 });
    await expect(officesPage.errorText).toHaveText(
      mockText('pages/offices/error.html', 'empty__text')!,
    );
    await expect(officesPage.header).toBeVisible();
    await expect(officesPage.loading).toHaveCount(0);

    // When Mondino answers again and "Try again" is used, the offices are listed
    api.answer('GET', NORTHWIND_OFFICES, northwindOffices());
    await officesPage.tryAgain.click();
    await expect(officesPage.cards).toHaveCount(3);
    await expect(officesPage.error).toHaveCount(0);
    await expect(page).toHaveURL('/offices');
  });

  test('with no office yet it says so, and asks for the places the team works from', async ({
    api,
    officesPage,
  }) => {
    // Given a team with no office
    api.answer('GET', NORTHWIND_OFFICES, NO_OFFICES);
    await officesPage.open();

    // Then the screen is offices/empty, without its "Add your first office" (journey 37)
    await expect(officesPage.lead).toHaveText(mockText('pages/offices/empty.html', 'page__lead')!);
    await expect(officesPage.emptyTitle).toHaveText(
      mockText('pages/offices/empty.html', 'empty__title')!,
    );
    await expect(officesPage.emptyTitle).toHaveRole('heading', { level: 2 });
    await expect(officesPage.emptyText).toHaveText(
      mockText('pages/offices/empty.html', 'empty__text')!,
    );
    await expect(officesPage.cards).toHaveCount(0);
  });

  test('"Invite teammate" in the header opens the invite dialog', async ({
    api,
    officesPage,
    inviteDialog,
  }) => {
    // Given Offices open
    api.answer('GET', NORTHWIND_OFFICES, northwindOffices());
    await officesPage.open();
    await expect(officesPage.cards).toHaveCount(3);

    // When "Invite teammate" is used, the invite dialog opens (L2-054, L2-025)
    await officesPage.inviteTeammate.click();
    await expect(inviteDialog.title).toHaveText('Invite teammates to Northwind');
  });
});
