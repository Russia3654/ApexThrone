import { isPastDate, localDate } from './localDate';

// January and the 5th: the zero padding is what these tests are for.
const now = new Date(2026, 0, 5, 15, 30);

test('localDate gives the local day as YYYY-MM-DD with zero padding', () => {
  expect(localDate(now)).toBe('2026-01-05');
});

test('a day before today is past', () => {
  expect(isPastDate('2026-01-04', now)).toBe(true);
});

test('today is not past', () => {
  expect(isPastDate('2026-01-05', now)).toBe(false);
});

test('a later day is not past', () => {
  expect(isPastDate('2026-01-06', now)).toBe(false);
});
