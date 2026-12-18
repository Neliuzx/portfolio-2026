import { useEffect, useState } from "react";
import getRepos, { type Repo } from "../services/github";

function useGithubRepos() {
  const [repos, setRepos] = useState<Repo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        setRepos(await getRepos());
      } catch (e) {
        if (e instanceof Error) {
          setError(e.message);
        } else {
          setError("Error loading projects.");
        }
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  return { repos, loading, error };
}

export default useGithubRepos;
