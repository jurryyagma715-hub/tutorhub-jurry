import { useCallback, useEffect, useState } from 'react';

import { getReminderId } from '@/services/reminderStore';

/** Reads the local notification id saved for a booking. */
export function useReminderId(bookingId: string | undefined) {
  const [reminderId, setReminderId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(bookingId !== undefined);
  const [version, setVersion] = useState(0);

  const reload = useCallback(() => {
    setVersion((current) => current + 1);
  }, []);

  useEffect(() => {
    if (bookingId === undefined) {
      setReminderId(null);
      setIsLoading(false);
      return;
    }

    let active = true;
    setIsLoading(true);

    void getReminderId(bookingId)
      .then((saved) => {
        if (active) {
          setReminderId(saved);
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [bookingId, version]);

  return { reminderId, isLoading, reload };
}
