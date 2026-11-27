import { useEffect, useState } from 'react';

/**
 * Returns the live local device Date, refreshing periodically and whenever
 * the tab regains focus or visibility so greetings and dates are never stale.
 */
export function useCurrentTime(intervalMs: number = 15000): Date {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const syncNow = () => setNow(new Date());

    const timer = window.setInterval(syncNow, intervalMs);
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        syncNow();
      }
    };

    window.addEventListener('focus', syncNow);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', syncNow);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [intervalMs]);

  return now;
}
