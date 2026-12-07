import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import type { OfficeView } from '@mondino/api';
import { Avatar } from '../avatar/avatar';

/**
 * One office on Offices (docs/design-system/components/office, L2-058): a region named by the
 * office's name. Its first column says who and where: the name with "HQ" or "Your office" in
 * words, the street address after a pin icon, and the teammates who work there as links to the
 * Globe, each a 44 × 44 px target, with the count under them. The grid takes the office's time
 * and its sky as its second and third columns (journeys 33 to 35). Its words are data, rendered as
 * text; it injects nothing.
 */
@Component({
  selector: 'mo-office-card',
  imports: [Avatar],
  templateUrl: './office-card.html',
  styleUrl: './office-card.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OfficeCard {
  readonly office = input.required<OfficeView>();

  /** A teammate's avatar was used with a plain click or Enter: their id. */
  readonly teammateChosen = output<string>();

  protected choose(event: MouseEvent, teammateId: string): void {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    event.preventDefault();
    this.teammateChosen.emit(teammateId);
  }
}
