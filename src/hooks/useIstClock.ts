import { useEffect, useState } from 'react';

function formatIstTime(): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date());
  } catch {
    return '06:30';
  }
}

export function useIstClock(): string {
  const [time, setTime] = useState<string>(() => formatIstTime());

  useEffect(() => {
    setTime(formatIstTime());
    const interval = window.setInterval(() => {
      setTime(formatIstTime());
    }, 30_000);

    return () => window.clearInterval(interval);
  }, []);

  return time;
}

