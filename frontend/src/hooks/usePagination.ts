import { useState } from 'react';
import { PageSlice, paginate } from '../utils/paginate';

export function usePagination<T>(items: T[]): PageSlice<T> & {
  goTo: (page: number) => void;
} {
  const [page, setPage] = useState(1);
  const slice = paginate(items, page);
  return { ...slice, goTo: setPage };
}
