// "YYYY-MM-DD" of a day in local time, to compare with start dates as plain text.
export function localDate(now: Date = new Date()): string {
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

// A tournament is over once its start date is before today (the public list uses the same rule).
export function isPastDate(startDate: string, now: Date = new Date()): boolean {
  return startDate < localDate(now);
}
