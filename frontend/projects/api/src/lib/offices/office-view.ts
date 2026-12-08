import type { OfficeStatus, OfficeTeammate } from './office';

/** A teammate on an office's card, with the address of the Globe with their pin selected. */
export interface OfficeTeammateView extends OfficeTeammate {
  readonly address: string;
}

/**
 * One office as its card draws it (view-offices): who and where. The page builds it from an
 * `Office` each minute of the shared clock; the card renders it and injects nothing. Its sky joins
 * with journeys 34 and 35.
 */
export interface OfficeView {
  readonly id: string;
  readonly name: string;
  readonly streetAddress: string;
  readonly isHeadquarters: boolean;
  readonly isViewers: boolean;
  readonly teammates: readonly OfficeTeammateView[];
  /** "4 teammates · 40 desks", or "No one works from Bologna yet · 12 desks". */
  readonly count: string;
  /** Its local time on the viewer's clock: "10:05", or "10:05 am" (L2-059). */
  readonly time: string;
  /** Its day and offset: "Monday 27 Oct · 5h behind you", or "Monday 27 Oct · same time as you". */
  readonly day: string;
  /** Whether its doors are open now, in its own time. */
  readonly status: OfficeStatus;
  /** Its hours on the viewer's clock: "09:00–17:30 weekdays". */
  readonly hours: string;
}
