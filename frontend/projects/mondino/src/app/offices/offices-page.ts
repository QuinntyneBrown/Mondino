import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  untracked,
} from '@angular/core';
import { Router } from '@angular/router';
import {
  CLOCK,
  HttpOfficesApi,
  OFFICES_API,
  SETTINGS_STORE,
  type ClockFormat,
  type Office,
  type OfficeView,
} from '@mondino/api';
import { Button, EmptyState, OfficeCard, OfficePlaceholder, Skeleton } from '@mondino/components';
import {
  defaultClockFormat,
  formatDay,
  formatOffset,
  formatTime,
  localTime,
  officeCount,
  officeHoursLabel,
  officesSummary,
  officeStatus,
  offsetBetween,
} from '@mondino/domain';
import { TeamStore } from '../team/team-store';
import { OfficesStore } from './offices-store';

/**
 * Offices (`/offices`, L2-058): the team's offices, one card each, in the order they were added,
 * counted under the heading. It is loaded under `TeamShell`, whose header and clock it shares; its
 * store and the HTTP client are its own, so they stay out of the initial bundle and go with it.
 * An avatar opens the Globe with that teammate's pin selected. Each office's time and status are
 * worked out each minute of the shell's one `CLOCK`; the page starts no timer (L2-059, L2-047).
 */
@Component({
  selector: 'mo-offices-page',
  imports: [Button, EmptyState, OfficeCard, OfficePlaceholder, Skeleton],
  providers: [OfficesStore, { provide: OFFICES_API, useClass: HttpOfficesApi }],
  templateUrl: './offices-page.html',
  styleUrl: './offices-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OfficesPage {
  private readonly router = inject(Router);
  private readonly team = inject(TeamStore);
  private readonly clock = inject(CLOCK);
  private readonly settings = inject(SETTINGS_STORE);
  protected readonly store = inject(OfficesStore);

  /** "3 offices · 9 teammates work from one · the rest are remote", or "No offices yet". */
  protected readonly summary = computed(() => {
    const read = this.store.offices();
    return read ? officesSummary(read.offices.length, read.inOfficeCount) : '';
  });

  /** The placeholder cards drawn while the offices are read: three, as pages/offices/loading. */
  protected readonly loadingCards = [1, 2, 3];

  /** The viewer's pin: their time zone and, until they choose a clock, their country's. */
  private readonly viewer = computed(() => this.team.team()?.pins.find((pin) => pin.isViewer));

  /** The viewer's clock, as saved on Profile & Settings, or their country's (L2-033). */
  private readonly clockFormat = computed(
    () => this.settings.clockFormat() ?? defaultClockFormat(this.viewer()?.country ?? ''),
  );

  /** The shared clock's minute: every office's time moves with it, and with nothing else. */
  private readonly now = computed(() => {
    this.clock.minute();
    return untracked(() => this.clock.now());
  });

  /** Each office as its card draws it, at this minute. */
  protected readonly views = computed(() => {
    const now = this.now();
    const format = this.clockFormat();
    const viewerTimeZoneId = this.viewer()?.timeZoneId;
    return (this.store.offices()?.offices ?? []).map((office) =>
      this.viewOf(office, now, format, viewerTimeZoneId),
    );
  });

  constructor() {
    void this.store.load();

    // A team the session no longer has: the same address now says an invite link is needed.
    effect(() => {
      if (this.team.state() === 'Forgotten')
        void this.router.navigateByUrl(this.router.url, {
          onSameUrlNavigation: 'reload',
          replaceUrl: true,
        });
    });
  }

  protected choose(teammateId: string): void {
    void this.router.navigateByUrl(this.addressOf(teammateId));
  }

  private viewOf(
    office: Office,
    now: number,
    format: ClockFormat,
    viewerTimeZoneId: string | undefined,
  ): OfficeView {
    const timeZoneId = office.city.timeZoneId;
    const time = localTime(now, timeZoneId);
    const offset = viewerTimeZoneId
      ? ` · ${formatOffset(offsetBetween(now, timeZoneId, viewerTimeZoneId), 'panel')}`
      : '';
    return {
      id: office.id,
      name: office.name,
      streetAddress: office.streetAddress,
      isHeadquarters: office.isHeadquarters,
      isViewers: office.isViewers,
      teammates: office.teammates.map((teammate) => ({
        ...teammate,
        address: this.addressOf(teammate.teammateId),
      })),
      count: officeCount(office.name, office.teammates.length, office.desks),
      time: formatTime(time, format),
      day: `${formatDay(time)}${offset}`,
      status: officeStatus(office, office.closures, timeZoneId, now),
      hours: officeHoursLabel(office, format),
    };
  }

  /** The address that selects a teammate on the Globe. */
  private addressOf(teammateId: string): string {
    return this.router.serializeUrl(
      this.router.createUrlTree(['/globe'], { queryParams: { teammate: teammateId } }),
    );
  }
}
