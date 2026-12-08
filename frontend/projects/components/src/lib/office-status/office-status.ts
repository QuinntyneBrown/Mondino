import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import type { OfficeStatus as OfficeStatusValue } from '@mondino/api';

const words: Record<OfficeStatusValue, string> = {
  open: 'Open',
  'closing-soon': 'Closing soon',
  closed: 'Closed',
  'closed-today': 'Closed today',
};

/**
 * Whether an office's doors are open now (docs/design-system/components/office-status, L2-059):
 * its words, with a dot that only repeats them. "Closing soon" has a ring round its dot, so it is
 * told from "Open" by more than colour (L2-041). It is not a teammate's status.
 */
@Component({
  selector: 'mo-office-status',
  templateUrl: './office-status.html',
  styleUrl: './office-status.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'office-status',
    '[class.office-status--open]': "status() === 'open'",
    '[class.office-status--closing]': "status() === 'closing-soon'",
    '[class.office-status--closed]': "status() === 'closed' || status() === 'closed-today'",
  },
})
export class OfficeStatus {
  readonly status = input.required<OfficeStatusValue>();

  protected readonly words = computed(() => words[this.status()]);
}
