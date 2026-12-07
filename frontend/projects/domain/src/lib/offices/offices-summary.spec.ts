// Traces to: L2-058
import { officesSummary } from './offices-summary';

describe('officesSummary', () => {
  it('counts the cast as the mock does: three offices, nine teammates', () =>
    expect(officesSummary(3, 9)).toBe(
      '3 offices · 9 teammates work from one · the rest are remote',
    ));

  it('says "1 office" in the singular', () =>
    expect(officesSummary(1, 4)).toBe(
      '1 office · 4 teammates work from one · the rest are remote',
    ));

  it('says "1 teammate" in the singular', () =>
    expect(officesSummary(2, 1)).toBe(
      '2 offices · 1 teammate works from one · the rest are remote',
    ));

  it('says "No offices yet" for a team with none', () =>
    expect(officesSummary(0, 0)).toBe('No offices yet'));
});
