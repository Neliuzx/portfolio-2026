import type { Stat } from "../data/stats";

const API_URL = "https://api.neliuzx.com";

async function getStats(): Promise<Stat[]> {
  const response = await fetch(`${API_URL}/stats`);
  if (!response.ok) {
    throw new Error(`Response status: ${response.status}`);
  }
  const data: unknown = await response.json();
  if (!Array.isArray(data)) {
    throw new Error("Unexpected stats format");
  }
  return data as Stat[];
}

export default getStats;
