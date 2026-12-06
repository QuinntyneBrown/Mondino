import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * Offices (`/offices`, L2-058): the team's offices, one card each, in the order they were added.
 * It is loaded under `TeamShell`, whose header and clock it shares.
 */
@Component({
  selector: 'mo-offices-page',
  templateUrl: './offices-page.html',
  styleUrl: './offices-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OfficesPage {}
