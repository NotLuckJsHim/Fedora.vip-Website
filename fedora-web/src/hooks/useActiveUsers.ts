import { useEffect, useState } from 'react';
import { fetchActiveUsers } from '../lib/discordStats';

const REFRESH_MS = 60_000;

export function useActiveUsers() {
  const [count, setCount] = useState<number | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const online = await fetchActiveUsers();
      if (cancelled) return;
      if (online !== null) {
        setCount(online);
      }
      setLoaded(true);
    }

    load();
    const timer = window.setInterval(load, REFRESH_MS);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, []);

  return { count, loaded };
}
