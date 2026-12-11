// Traces to: L2-058, L2-048, L2-047
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  ApiError,
  CLOCK,
  OFFICES_API,
  TEAM_MEMBERSHIP,
  type Office,
  type Offices,
  type OfficesApi,
} from '@mondino/api';
import { OfficesStore } from './offices-store';

const minute = 60_000;
const start = Date.UTC(2025, 9, 27, 14, 5);

function office(name: string): Office {
  return {
    id: name,
    name,
    streetAddress: `${name} street`,
    city: { cityName: name, region: null, countryCode: 'IT', timeZoneId: 'Europe/Rome' },
    desks: 10,
    opensAt: '09:00',
    closesAt: '18:00',
    isHeadquarters: false,
    isViewers: false,
    teammates: [],
    closures: [],
    forecastState: 'Unavailable',
    forecast: null,
  };
}

function offices(...names: string[]): Offices {
  return { offices: names.map(office), inOfficeCount: 0 };
}

describe('OfficesStore', () => {
  let answers: ((signal: AbortSignal) => Promise<Offices>)[];
  let reads: number;
  let signals: AbortSignal[];
  let now: ReturnType<typeof signal<number>>;
  let store: OfficesStore;

  async function settle(): Promise<void> {
    TestBed.tick();
    for (let i = 0; i < 4; i++) await Promise.resolve();
  }

  /** The clock's minute moves on, as the shell's clock ticks; effects then run. */
  async function tickTo(minutes: number): Promise<void> {
    now.set(start + minutes * minute);
    await settle();
  }

  beforeEach(async () => {
    answers = [];
    reads = 0;
    signals = [];
    now = signal(start);
    const api: OfficesApi = {
      getOffices: (_teamId, abort) => {
        reads++;
        signals.push(abort);
        const next = answers.shift();
        return next ? next(abort) : Promise.resolve(offices('Milan'));
      },
    };
    TestBed.configureTestingModule({
      providers: [
        OfficesStore,
        { provide: OFFICES_API, useValue: api },
        { provide: CLOCK, useValue: { now: () => now(), minute: now } },
        {
          provide: TEAM_MEMBERSHIP,
          useValue: {
            current: signal({ teamId: 't1', teammateId: 'sofia', teamName: 'Northwind' }),
            remember: () => undefined,
            forget: () => undefined,
          },
        },
      ],
    });
    store = TestBed.inject(OfficesStore);
  });

  it('is Loading until the offices are read, then Ready with them in the order given', async () => {
    let answer!: (each: Offices) => void;
    answers.push(() => new Promise((done) => (answer = done)));
    const loading = store.load();
    expect(store.state()).toBe('Loading');
    answer(offices('Toronto', 'Milan', 'Rome'));
    await loading;
    expect(store.state()).toBe('Ready');
    expect(store.offices()?.offices.map((each) => each.name)).toEqual(['Toronto', 'Milan', 'Rome']);
  });

  it('is Failed when the read fails, and retry() reads again', async () => {
    answers.push(() => Promise.reject(new ApiError(ApiError.unreachable, 0)));
    await store.load();
    expect(store.state()).toBe('Failed');

    answers.push(() => Promise.resolve(offices('Rome')));
    await store.retry();
    expect(store.state()).toBe('Ready');
    expect(store.offices()?.offices.map((each) => each.name)).toEqual(['Rome']);
  });

  it('reads again at the minute 15 minutes after the last good read, and not before', async () => {
    await store.load();
    await tickTo(14);
    expect(reads).toBe(1);
    await tickTo(15);
    expect(reads).toBe(2);
    await tickTo(29);
    expect(reads).toBe(2);
    await tickTo(30);
    expect(reads).toBe(3);
  });

  it('reads at once at the first tick after a rest longer than 15 minutes', async () => {
    await store.load();
    await tickTo(75);
    expect(reads).toBe(2);
  });

  it('keeps what it shows when a refresh fails, and tries again at the next tick', async () => {
    await store.load();
    answers.push(() => Promise.reject(new ApiError(ApiError.unreachable, 0)));
    await tickTo(15);
    expect(store.state()).toBe('Ready');
    expect(store.offices()?.offices.map((each) => each.name)).toEqual(['Milan']);

    answers.push(() => Promise.resolve(offices('Milan', 'Rome')));
    await tickTo(16);
    expect(reads).toBe(3);
    expect(store.offices()?.offices.map((each) => each.name)).toEqual(['Milan', 'Rome']);
  });

  it('starts no second read while one is pending', async () => {
    await store.load();
    answers.push(() => new Promise<Offices>(() => undefined));
    await tickTo(15);
    await tickTo(16);
    await tickTo(17);
    expect(reads).toBe(2);
  });

  it('cancels the open read when it is released', async () => {
    answers.push(() => new Promise<Offices>(() => undefined));
    void store.load();
    TestBed.resetTestingModule();
    expect(signals[0].aborted).toBe(true);
  });
});
