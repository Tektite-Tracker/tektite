import { useEffect, useState } from 'react';

const minuteMs = 60_000;

export function useNow() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), minuteMs);
    return () => window.clearInterval(id);
  }, []);
  return now;
}
