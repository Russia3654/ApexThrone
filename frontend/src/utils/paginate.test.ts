import { paginate } from './paginate';

const items = Array.from({ length: 25 }, (_, index) => index + 1);

test('the first page holds the first ten', () => {
  const slice = paginate(items, 1);

  expect(slice.rows).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  expect(slice).toMatchObject({ page: 1, pages: 3 });
});

test('the last page holds the rest', () => {
  expect(paginate(items, 3).rows).toEqual([21, 22, 23, 24, 25]);
});

test('a page number out of range is brought back into range', () => {
  expect(paginate(items, 9).page).toBe(3);
  expect(paginate(items, 0).page).toBe(1);
});

test('an empty list is one empty page', () => {
  expect(paginate([], 1)).toEqual({ rows: [], page: 1, pages: 1 });
});

test('exactly ten items fit on one page', () => {
  expect(paginate(items.slice(0, 10), 1).pages).toBe(1);
});
