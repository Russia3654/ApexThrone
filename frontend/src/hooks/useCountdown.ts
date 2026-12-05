import { useEffect, useState } from 'react';
import { timeLeft, TimeLeft } from '../utils/countdown';

// Time left until `startDate`, refreshed every second.
export function useCountdown(startDate: string): TimeLeft {
  const [left, setLeft] = useState(() => timeLeft(startDate, new Date()));

  useEffect(() => {
    const id = setInterval(() => setLeft(timeLeft(startDate, new Date())), 1000);
    return () => clearInterval(id);
  }, [startDate]);

  return left;
}
