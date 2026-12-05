import { act, renderHook } from '@testing-library/react';
import { usePagination } from './usePagination';

const items = Array.from({ length: 25 }, (_, index) => index + 1);

test('starts on the first page', () => {
  const { result } = renderHook(() => usePagination(items));

  expect(result.current.page).toBe(1);
  expect(result.current.rows).toHaveLength(10);
});

test('goTo changes the page', () => {
  const { result } = renderHook(() => usePagination(items));

  act(() => result.current.goTo(3));

  expect(result.current.page).toBe(3);
  expect(result.current.rows).toEqual([21, 22, 23, 24, 25]);
});

test('when the list shrinks, the page falls back to the last one', () => {
  const { result, rerender } = renderHook(({ list }) => usePagination(list), {
    initialProps: { list: items },
  });
  act(() => result.current.goTo(3));

  rerender({ list: items.slice(0, 12) });

  expect(result.current.page).toBe(2);
  expect(result.current.rows).toEqual([11, 12]);
});
