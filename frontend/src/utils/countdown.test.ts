import { timeLeft } from './countdown';

test('counts days, hours, minutes and seconds to the start of the day', () => {
  const now = new Date(2026, 11, 10, 22, 58, 55); // 10 Dec 22:58:55
  // 12 Dec 00:00:00 is 1 day, 1 hour, 1 minute and 5 seconds away
  expect(timeLeft('2026-12-12', now)).toEqual({ days: 1, hours: 1, minutes: 1, seconds: 5 });
});

test('is all zeros once the start day has begun', () => {
  const now = new Date(2026, 11, 12, 9, 0, 0);

  expect(timeLeft('2026-12-12', now)).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 0 });
});
