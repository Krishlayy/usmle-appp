/** Every QBank card uses the same crisp surface; banks are told apart by title, not colour. */
export function stockFor(_slug: string): string {
  return 'card-face';
}
