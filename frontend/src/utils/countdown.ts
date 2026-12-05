export type TimeLeft = { days: number; hours: number; minutes: number; seconds: number };

// Time from `now` until midnight (local time) at the start of `startDate` ("YYYY-MM-DD").
// Never negative: once the day has begun it is all zeros.
export function timeLeft(startDate: string, now: Date): TimeLeft {
  const [year, month, day] = startDate.split('-').map(Number);
  const target = new Date(year, month - 1, day).getTime();
  const total = Math.max(0, Math.floor((target - now.getTime()) / 1000));
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}
