import { useEffect, useState } from 'react';

/**
 * Delays updating a rapidly changing value (e.g., search box text) until the user
 * pauses typing for `delayMs`, without delaying pagination or dropdown changes.
 */
export function useDebouncedValue<T>(value: T, delayMs = 250): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebounced(value);
    }, delayMs);

    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
