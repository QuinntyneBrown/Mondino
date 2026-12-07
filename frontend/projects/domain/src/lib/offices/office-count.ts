/**
 * The line under an office's avatars (L2-058): "4 teammates · 40 desks", in the singular for one,
 * or "No one works from Bologna yet · 12 desks" for an office no teammate works from.
 */
export function officeCount(name: string, teammates: number, desks: number): string {
  const counted = desks === 1 ? '1 desk' : `${desks} desks`;
  if (teammates === 0) return `No one works from ${name} yet · ${counted}`;
  const who = teammates === 1 ? '1 teammate' : `${teammates} teammates`;
  return `${who} · ${counted}`;
}
