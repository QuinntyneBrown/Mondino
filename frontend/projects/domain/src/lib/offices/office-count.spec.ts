// Traces to: L2-058
import { officeCount } from './office-count';

describe('officeCount', () => {
  it('counts Toronto as the mock does: four teammates, 40 desks', () =>
    expect(officeCount('Toronto', 4, 40)).toBe('4 teammates · 40 desks'));

  it('says "1 teammate" and "1 desk" in the singular', () =>
    expect(officeCount('Rome', 1, 1)).toBe('1 teammate · 1 desk'));

  it('says no one works from an office with no teammate yet, with its desks', () =>
    expect(officeCount('Bologna', 0, 12)).toBe('No one works from Bologna yet · 12 desks'));
});
