import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Skeleton } from '../skeleton/skeleton';

/**
 * An office's card while Offices loads (pages/offices/loading): the card's frame, with a
 * placeholder where each of its three columns will be. It is decorative: the screen announces the
 * wait.
 */
@Component({
  selector: 'mo-office-placeholder',
  imports: [Skeleton],
  templateUrl: './office-placeholder.html',
  styleUrl: './office-placeholder.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true' },
})
export class OfficePlaceholder {}
