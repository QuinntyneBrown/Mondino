import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { HttpOfficesApi, OFFICES_API } from '@mondino/api';
import { officesSummary } from '@mondino/domain';
import { OfficesStore } from './offices-store';

/**
 * Offices (`/offices`, L2-058): the team's offices, one card each, in the order they were added,
 * counted under the heading. It is loaded under `TeamShell`, whose header and clock it shares; its
 * store and the HTTP client are its own, so they stay out of the initial bundle and go with it.
 */
@Component({
  selector: 'mo-offices-page',
  providers: [OfficesStore, { provide: OFFICES_API, useClass: HttpOfficesApi }],
  templateUrl: './offices-page.html',
  styleUrl: './offices-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OfficesPage {
  protected readonly store = inject(OfficesStore);

  /** "3 offices · 9 teammates work from one · the rest are remote", or "No offices yet". */
  protected readonly summary = computed(() => {
    const read = this.store.offices();
    return read ? officesSummary(read.offices.length, read.inOfficeCount) : '';
  });

  constructor() {
    void this.store.load();
  }
}
