import type { Locator, Page } from '@playwright/test';
import { shapesOf, type MockOfficeSky } from '../support/mocks';

/** Offices: the team's offices, one card each, in the order they were added. */
export class OfficesPage {
  readonly main: Locator;
  readonly title: Locator;
  /** "3 offices · 9 teammates work from one · the rest are remote", or "No offices yet". */
  readonly lead: Locator;
  /** The header over the teammate screens, its "Offices" link and "Invite teammate". */
  readonly header: Locator;
  readonly officesLink: Locator;
  readonly inviteTeammate: Locator;
  /** One card per office, each a region named by the office's name. */
  readonly cards: Locator;
  readonly cardNames: Locator;
  /** With no office: what the screen says. */
  readonly empty: Locator;
  readonly emptyTitle: Locator;
  readonly emptyText: Locator;
  /** The placeholder cards and their announcement. */
  readonly loading: Locator;
  readonly loadingCards: Locator;
  readonly loadingAnnouncement: Locator;
  /** The error state and its "Try again". */
  readonly error: Locator;
  readonly errorTitle: Locator;
  readonly errorText: Locator;
  readonly tryAgain: Locator;
  /** Every image in the screen: a name typed as markup must make none. */
  readonly images: Locator;

  constructor(readonly page: Page) {
    this.main = page.locator('main#main');
    this.title = this.main.locator('h1');
    this.lead = this.main.locator('.page__lead');
    this.header = page.locator('header.app-header');
    this.officesLink = this.header.getByRole('link', { name: 'Offices', exact: true });
    this.inviteTeammate = this.header.getByRole('button', { name: 'Invite teammate' });
    this.cards = this.main.locator('section.office');
    this.cardNames = this.cards.locator('.office__name');
    this.empty = this.main.locator('.empty');
    this.emptyTitle = this.empty.locator('.empty__title');
    this.emptyText = this.empty.locator('.empty__text');
    this.loading = this.main.locator('.offices__list[aria-label="Loading offices"]');
    this.loadingCards = this.loading.locator('.office');
    this.loadingAnnouncement = this.main.getByRole('status').filter({ hasText: 'Loading' });
    this.error = this.main.locator('.empty--error');
    this.errorTitle = this.error.locator('.empty__title');
    this.errorText = this.error.locator('.empty__text');
    this.tryAgain = this.main.getByRole('button', { name: 'Try again' });
    this.images = this.main.locator('img');
  }

  async open(): Promise<void> {
    await this.page.goto('/offices');
  }

  /** An office's card, the region named by its name. */
  card(name: string): Locator {
    return this.main.getByRole('region', { name, exact: true });
  }

  /** The badges beside a card's name, in words: "HQ", "Your office". */
  badges(card: Locator): Locator {
    return card.locator('.office__title .badge');
  }

  /** A card's street address, and the pin icon before it. */
  address(card: Locator): Locator {
    return card.locator('.office__address');
  }

  addressIcon(card: Locator): Locator {
    return card.locator('.office__address svg');
  }

  /** A card's teammates, each a link named for the teammate. */
  avatars(card: Locator): Locator {
    return card.locator('.office__people .avatar-group a');
  }

  avatar(card: Locator, name: string): Locator {
    return card.getByRole('link', { name, exact: true });
  }

  /** "4 teammates · 40 desks", or "No one works from Bologna yet · 12 desks". */
  count(card: Locator): Locator {
    return card.locator('.office__count');
  }

  /** A card's local time: "10:05", or "10:05 am" on the 12-hour clock. */
  clock(card: Locator): Locator {
    return card.locator('.office__clock');
  }

  /** A card's day and offset: "Monday 27 Oct · 5h behind you". */
  day(card: Locator): Locator {
    return card.locator('.office__day');
  }

  /** A card's office status, in words with a dot: "Open", "Closing soon", "Closed", "Closed today". */
  status(card: Locator): Locator {
    return card.locator('.office__hours .office-status');
  }

  /** A card's opening hours after its status: "09:00–17:30 weekdays". */
  hours(card: Locator): Locator {
    return card.locator('.office__hours > span');
  }

  /** Each card's time as the mocks draw it, in the order of the cards. */
  async times(): Promise<
    {
      name: string;
      clock: string;
      day: string;
      status: string;
      statusClass: string;
      hours: string;
    }[]
  > {
    return this.cards.evaluateAll((cards: HTMLElement[]) =>
      cards.map((card) => {
        const text = (selector: string) =>
          card.querySelector(selector)?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
        const status = card.querySelector('.office__hours .office-status');
        return {
          name: text('.office__name'),
          clock: text('.office__clock'),
          day: text('.office__day'),
          status: status?.textContent?.trim() ?? '',
          statusClass:
            [...(status?.classList ?? [])].find((name) => name.startsWith('office-status--')) ?? '',
          hours: text('.office__hours > span'),
        };
      }),
    );
  }

  /** A card's weather now: its condition's icon, the temperature and the line under it. */
  weatherNow(card: Locator): Locator {
    return card.locator('.weather-now:not(.weather-now--note)');
  }

  /** The icon of a card's weather now, named by its condition's word: "Rainy". */
  weatherIcon(card: Locator, word: string): Locator {
    return this.weatherNow(card).getByRole('img', { name: word, exact: true });
  }

  /** Each of a card's five days by its name: "Today", "Tue". */
  forecastDayNames(card: Locator): Locator {
    return this.forecastDays(card).locator('.forecast__day');
  }

  /** A day's icon, named by its condition's word. */
  dayIcon(day: Locator, word: string): Locator {
    return day.getByRole('img', { name: word, exact: true });
  }

  /** A day's high and low, with the words assistive technology hears: "High 9°", "Low 4°". */
  dayHigh(day: Locator): Locator {
    return day.locator('.forecast__hi');
  }

  dayLow(day: Locator): Locator {
    return day.locator('.forecast__lo');
  }

  /** A card's sunrise and sunset: "Sunrise 07:52", "Sunset 18:12". */
  sun(card: Locator): Locator {
    return card.locator('.office__sun');
  }

  /** A card's five days, each a list item. */
  forecastDays(card: Locator): Locator {
    return card.locator('.office__forecast .forecast li');
  }

  /** What a card says when its weather, or its forecast, is unavailable. */
  weatherNote(card: Locator): Locator {
    return card.locator('.weather-now--note');
  }

  forecastNote(card: Locator): Locator {
    return card.locator('.forecast--note');
  }

  /** Each card's sky as the mocks draw it, in the order of the cards, its icons as their shapes. */
  async skies(): Promise<MockOfficeSky[]> {
    const read = await this.cards.evaluateAll((cards: HTMLElement[]) =>
      cards.map((card) => {
        const spoken = (element: Element | null | undefined) =>
          element ? (element as HTMLElement).innerText.replace(/\s+/g, ' ').trim() : null;
        const words = (element: Element | null | undefined) =>
          element?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
        const now = card.querySelector('.weather-now:not(.weather-now--note)');
        const icon = now?.querySelector('svg[role="img"]');
        return {
          name: words(card.querySelector('.office__name')),
          now: now
            ? {
                icon: icon?.outerHTML ?? '',
                iconName: icon?.getAttribute('aria-label') ?? '',
                temperature: words(now.querySelector('.weather-now__temp')),
                more: [...now.querySelectorAll('.weather-now__more > span')].map(words),
              }
            : null,
          sun: spoken(card.querySelector('.office__sun')),
          forecastHeading: card.querySelector('.office__forecast h3')?.textContent ?? null,
          days: [...card.querySelectorAll('.office__forecast .forecast li')].map((day) => {
            const dayIcon = day.querySelector('svg[role="img"]');
            return {
              day: words(day.querySelector('.forecast__day')),
              icon: dayIcon?.outerHTML ?? '',
              iconName: dayIcon?.getAttribute('aria-label') ?? '',
              high: words(day.querySelector('.forecast__hi')),
              low: words(day.querySelector('.forecast__lo')),
            };
          }),
          weatherNote: card.querySelector('.weather-now--note')?.textContent?.trim() ?? null,
          forecastNote: card.querySelector('.forecast--note')?.textContent?.trim() ?? null,
        };
      }),
    );
    return read.map((sky) => ({
      ...sky,
      now: sky.now && { ...sky.now, icon: shapesOf(sky.now.icon) },
      days: sky.days.map((day) => ({ ...day, icon: shapesOf(day.icon) })),
    }));
  }

  /** Each avatar as the mock draws it: its name, initials and colour. */
  async avatarParts(card: Locator): Promise<{ name: string; initials: string; hue: string }[]> {
    return this.avatars(card).evaluateAll((links: HTMLElement[]) =>
      links.map((link) => {
        const avatar = link.querySelector('.avatar');
        return {
          name: link.getAttribute('aria-label') ?? '',
          initials: avatar?.textContent?.trim() ?? '',
          hue: [...(avatar?.classList ?? [])].find((name) => name.startsWith('hue-')) ?? '',
        };
      }),
    );
  }
}
