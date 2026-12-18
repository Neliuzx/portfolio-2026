import { useEffect, useState } from "react";
import { fallbackStats, type Stat } from "../data/stats";
import getStats from "../services/stats";

function useStats() {
  const [stats, setStats] = useState<Stat[]>(fallbackStats);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;

    async function load() {
      try {
        const data = await getStats();
        if (!ignore) setStats(data);
      } catch (e) {
        if (!ignore) setError(e instanceof Error ? e.message : "Error loading stats.");
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    load();
    return () => {
      ignore = true;
    };
  }, []);

  return { stats, loading, error };
}

export default useStats;
