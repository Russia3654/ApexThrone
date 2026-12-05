export const PAGE_SIZE = 10;

export type PageSlice<T> = { rows: T[]; page: number; pages: number };

// Cuts one page out of a list. A page number that is too high or too low
// is brought back into range (after a delete the last page can disappear).
export function paginate<T>(items: T[], page: number, size: number = PAGE_SIZE): PageSlice<T> {
  const pages = Math.max(1, Math.ceil(items.length / size));
  const current = Math.min(Math.max(1, page), pages);
  return { rows: items.slice((current - 1) * size, current * size), page: current, pages };
}
