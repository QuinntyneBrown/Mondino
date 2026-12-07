import type { OfficeTeammate } from './office';

/** A teammate on an office's card, with the address of the Globe with their pin selected. */
export interface OfficeTeammateView extends OfficeTeammate {
  readonly address: string;
}

/**
 * One office as its card draws it (view-offices): who and where. The page builds it from an
 * `Office`; the card renders it and injects nothing. Its time and its sky join with journeys 33 to 35.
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
}
