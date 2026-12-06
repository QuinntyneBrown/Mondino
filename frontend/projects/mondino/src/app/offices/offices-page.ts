import { ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';
import { Router } from '@angular/router';
import { HttpOfficesApi, OFFICES_API, type Office, type OfficeView } from '@mondino/api';
import { Button, EmptyState, OfficeCard, OfficePlaceholder, Skeleton } from '@mondino/components';
import { officeCount, officesSummary } from '@mondino/domain';
import { TeamStore } from '../team/team-store';
import { OfficesStore } from './offices-store';

/**
 * Offices (`/offices`, L2-058): the team's offices, one card each, in the order they were added,
 * counted under the heading. It is loaded under `TeamShell`, whose header and clock it shares; its
 * store and the HTTP client are its own, so they stay out of the initial bundle and go with it.
 * An avatar opens the Globe with that teammate's pin selected.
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
  protected readonly store = inject(OfficesStore);

  /** "3 offices · 9 teammates work from one · the rest are remote", or "No offices yet". */
  protected readonly summary = computed(() => {
    const read = this.store.offices();
    return read ? officesSummary(read.offices.length, read.inOfficeCount) : '';
  });

  /** The placeholder cards drawn while the offices are read: three, as pages/offices/loading. */
  protected readonly loadingCards = [1, 2, 3];

  /** Each office as its card draws it. */
  protected readonly views = computed(() =>
    (this.store.offices()?.offices ?? []).map((office) => this.viewOf(office)),
  );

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

  private viewOf(office: Office): OfficeView {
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
    };
  }

  /** The address that selects a teammate on the Globe. */
  private addressOf(teammateId: string): string {
    return this.router.serializeUrl(
      this.router.createUrlTree(['/globe'], { queryParams: { teammate: teammateId } }),
    );
  }
}
