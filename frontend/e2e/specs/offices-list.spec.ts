// Acceptance Test
// Traces to: L2-058, L2-023, L2-039, L2-044
// Description: Offices lists the team's offices in the order they were added, counted above the cards, each card saying who and where

import { expect, test } from '../fixtures/test';
import {
  BOLOGNA,
  MILAN,
  NORTHWIND_OFFICES,
  northwindOffices,
  OFFICE_ONLY_TEAMMATES,
  ROME,
  TORONTO,
} from '../fixtures/offices';
import { idOf, NORTHWIND_PINS, northwindPins } from '../fixtures/pins';
import { mockText } from '../support/mocks';
import { touchTarget } from '../support/layout';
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

  test('the cards are Toronto, Milan and Rome in that order, each a region named by its office, saying who and where', async ({
    api,
    officesPage,
  }) => {
    // Given Northwind's three offices, as pages/offices/default
    api.answer('GET', NORTHWIND_OFFICES, northwindOffices());
    await officesPage.open();

    // Then there is a card for each, in the order they were added, each a region named by the office
    await expect(officesPage.cardNames).toHaveText(['Toronto', 'Milan', 'Rome']);
    for (const name of ['Toronto', 'Milan', 'Rome'])
      await expect(officesPage.card(name)).toBeVisible();

    // And "HQ" beside Toronto and "Your office" beside Milan, in words; nothing beside Rome
    const toronto = officesPage.card('Toronto');
    const milan = officesPage.card('Milan');
    const rome = officesPage.card('Rome');
    await expect(officesPage.badges(toronto)).toHaveText(['HQ']);
    await expect(officesPage.badges(milan)).toHaveText(['Your office']);
    await expect(officesPage.badges(rome)).toHaveCount(0);

    // And each street address is under the name, after a pin icon hidden from assistive technology
    await expect(officesPage.address(toronto)).toHaveText(TORONTO.streetAddress);
    await expect(officesPage.address(milan)).toHaveText(MILAN.streetAddress);
    await expect(officesPage.address(rome)).toHaveText(ROME.streetAddress);
    await expect(officesPage.addressIcon(toronto)).toHaveAttribute('aria-hidden', 'true');

    // And the teammates who work there are avatars in their colours, named for them, as the mock draws them
    expect(await officesPage.avatarParts(toronto)).toEqual([
      { name: 'Ethan Clarke', initials: 'EC', hue: 'hue-4' },
      { name: 'Maya Singh', initials: 'MS', hue: 'hue-6' },
      { name: 'Olivia Tremblay', initials: 'OT', hue: 'hue-8' },
      { name: 'Daniel Okoro', initials: 'DO', hue: 'hue-10' },
    ]);
    expect(await officesPage.avatarParts(milan)).toEqual([
      { name: 'Sofia Bianchi', initials: 'SB', hue: 'hue-1' },
      { name: 'Luca Ferri', initials: 'LF', hue: 'hue-13' },
      { name: 'Giulia Romano', initials: 'GR', hue: 'hue-7' },
    ]);
    expect(await officesPage.avatarParts(rome)).toEqual([
      { name: 'Marco Conti', initials: 'MC', hue: 'hue-3' },
      { name: 'Chiara De Luca', initials: 'CD', hue: 'hue-11' },
    ]);

    // And under them the teammates and the desks, as the mock counts them
    await expect(officesPage.count(toronto)).toHaveText('4 teammates · 40 desks');
    await expect(officesPage.count(milan)).toHaveText('3 teammates · 16 desks');
    await expect(officesPage.count(rome)).toHaveText('2 teammates · 10 desks');

    // And each avatar is a link to the Globe with that teammate selected, a 44 × 44 px target
    await expect(officesPage.avatar(toronto, 'Ethan Clarke')).toHaveAttribute(
      'href',
      `/globe?teammate=${OFFICE_ONLY_TEAMMATES['Ethan Clarke']}`,
    );
    for (const avatar of await officesPage.avatars(milan).all()) {
      const target = await touchTarget(avatar);
      expect(Math.min(target.width, target.height)).toBeGreaterThanOrEqual(44);
    }
  });

  test('choosing an avatar opens the Globe with that teammate selected, and the viewer’s own avatar selects her own pin', async ({
    api,
    officesPage,
    globePage,
    page,
  }) => {
    // Given Offices, with Luca and Sofia in Milan
    api.answer('GET', NORTHWIND_OFFICES, northwindOffices());
    await officesPage.open();

    // When Sofia chooses Luca's avatar
    await officesPage.avatar(officesPage.card('Milan'), 'Luca Ferri').click();

    // Then the Globe opens with Luca's pin selected
    await expect(page).toHaveURL(`/globe?teammate=${idOf('Luca Ferri')}`);
    await expect(globePage.pin('Luca Ferri')).toHaveAttribute('aria-pressed', 'true');

    // When she goes back and chooses her own avatar, her own pin is selected
    await page.goBack();
    await officesPage.avatar(officesPage.card('Milan'), 'Sofia Bianchi').click();
    await expect(page).toHaveURL(`/globe?teammate=${idOf('Sofia Bianchi')}`);
    await expect(globePage.pin('Sofia Bianchi')).toHaveAttribute('aria-pressed', 'true');
  });

  test('an office no one works from says so in place of the avatars', async ({
    api,
    officesPage,
  }) => {
    // Given Northwind also works from Bologna, where no teammate works
    api.answer('GET', NORTHWIND_OFFICES, northwindOffices([TORONTO, BOLOGNA]));
    await officesPage.open();

    // Then Bologna's card has no avatar, and says no one works from it yet, and its desks
    const bologna = officesPage.card('Bologna');
    await expect(officesPage.avatars(bologna)).toHaveCount(0);
    await expect(officesPage.count(bologna)).toHaveText('No one works from Bologna yet · 12 desks');
  });

  test('an office’s name and street address typed as markup are shown as their characters', async ({
    api,
    officesPage,
  }) => {
    // Given an office whose name and street address are markup
    const markup = '<img src=x onerror=alert(1)>';
    api.answer(
      'GET',
      NORTHWIND_OFFICES,
      northwindOffices([{ ...ROME, name: markup, streetAddress: markup }]),
    );
    await officesPage.open();

    // Then they read as typed, and make no image (L2-044)
    await expect(officesPage.cardNames).toHaveText([markup]);
    await expect(officesPage.address(officesPage.card(markup))).toHaveText(markup);
    await expect(officesPage.images).toHaveCount(0);
  });
});
