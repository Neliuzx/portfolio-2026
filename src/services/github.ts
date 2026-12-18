export type Repo = {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  stargazers_count: number;
  fork: boolean;
  updated_at: string;
};

async function getRepos(): Promise<Repo[]> {
  const url =
    "https://api.github.com/users/neliuzx/repos?per_page=100&sort=updated";
  const reponse = await fetch(url);
  if (!reponse.ok) {
    throw new Error(`Response status: ${reponse.status}`);
  }
  const resultat: Repo[] = await reponse.json();
  return resultat;
}

export default getRepos;
