import { DestroyRef, effect, inject, Injectable, signal, untracked } from '@angular/core';
import { CLOCK, OFFICES_API, TEAM_MEMBERSHIP, type Offices } from '@mondino/api';
import { refreshIntervalMinutes } from '../team/team-store';

const refreshIntervalMs = refreshIntervalMinutes * 60_000;

/** Loading until the offices are read; Failed when the first read fails. */
export type OfficesState = 'Loading' | 'Ready' | 'Failed';

/**
 * The team's offices on the Offices screen (view-offices, L2-058). Provided by `OfficesPage`, so
 * its state goes when the teammate leaves the screen, and a read still open is cancelled then.
 *
 * The offices are read again quietly on the shell's one clock (ADR 0025, ADR 0032): at a minute
 * tick 15 minutes or more after the last good read, when none is pending, so never while the tab
 * is hidden and at once when it is shown after longer. A failed refresh keeps what the screen
 * shows, shows no banner, and is tried again at the next minute. The store has no timer of its own.
 */
@Injectable()
export class OfficesStore {
  private readonly api = inject(OFFICES_API);
  private readonly membership = inject(TEAM_MEMBERSHIP);
  private readonly clock = inject(CLOCK);
  private readonly releasing = new AbortController();

  readonly state = signal<OfficesState>('Loading');
  /** The offices and how many teammates work from one; null until they are read. */
  readonly offices = signal<Offices | null>(null);
  /** The minute the offices held were read; null until they are. */
  private readonly readAt = signal<number | null>(null);
  private readonly pending = signal(false);
  private readonly refreshFailed = signal(false);

  constructor() {
    inject(DestroyRef).onDestroy(() => this.releasing.abort());
    effect(() => {
      const minute = this.clock.minute();
      untracked(() => this.refreshIfDue(minute));
    });
  }

  /** Reads the offices, showing the placeholder until they answer. */
  async load(): Promise<void> {
    this.state.set('Loading');
    if (await this.read()) this.state.set('Ready');
    else if (!this.releasing.signal.aborted) this.state.set('Failed');
  }

  /** "Try again" on the error state. */
  retry(): Promise<void> {
    return this.load();
  }

  /** Reads quietly: the screen keeps what it shows; a failure is tried again at the next tick. */
  private async refresh(): Promise<void> {
    this.refreshFailed.set(!(await this.read()));
  }

  /** Reads the offices once, unless a read is pending; answers whether it succeeded. */
  private async read(): Promise<boolean> {
    const teamId = this.membership.current()?.teamId;
    if (!teamId || this.pending()) return false;
    this.pending.set(true);
    try {
      this.offices.set(await this.api.getOffices(teamId, this.releasing.signal));
      this.readAt.set(this.clock.minute());
      return true;
    } catch {
      return false;
    } finally {
      this.pending.set(false);
    }
  }

  private refreshIfDue(minute: number): void {
    const readAt = this.readAt();
    if (this.state() !== 'Ready' || readAt === null || this.pending()) return;
    if (this.refreshFailed() || minute - readAt >= refreshIntervalMs) void this.refresh();
  }
}
