/**
 * The line under Offices' heading (L2-058): "3 offices · 9 teammates work from one · the rest are
 * remote", with "1 office" and "1 teammate" in the singular, or "No offices yet".
 */
export function officesSummary(offices: number, inOfficeCount: number): string {
  if (offices === 0) return 'No offices yet';
  const counted = offices === 1 ? '1 office' : `${offices} offices`;
  const who = inOfficeCount === 1 ? '1 teammate works' : `${inOfficeCount} teammates work`;
  return `${counted} · ${who} from one · the rest are remote`;
}
