import { formatDate } from './formatDate';

test('writes a date the way a visitor reads it', () => {
  expect(formatDate('2031-01-05')).toBe('5 January 2031');
  expect(formatDate('2031-12-31')).toBe('31 December 2031');
});
