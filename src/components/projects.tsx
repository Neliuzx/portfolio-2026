import { useState } from "react";
import useGithubRepos from "../hooks/useGithubRepos";
import type { Repo } from "../services/github";
import "./projects.css";

const PAGE_SIZE = 5;

const dateFormat = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric" });

function Projects() {
  const { repos, loading, error } = useGithubRepos();
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const ownRepos = repos.filter((repo) => !repo.fork);

  const featured = ownRepos.reduce<Repo | null>(
    (best, repo) =>
      repo.stargazers_count > 0 && repo.stargazers_count > (best?.stargazers_count ?? 0) ? repo : best,
    null,
  );
  if (featured) {
    ownRepos.splice(ownRepos.indexOf(featured), 1);
    ownRepos.unshift(featured);
  }

  const visibleRepos = ownRepos.slice(0, visibleCount);
  const hasMore = visibleCount < ownRepos.length;

  return (
    <section id="projects" className="projects">
      <h2>Projects</h2>

      {loading && <p className="projects-status">Loading projects…</p>}

      {error && <p className="projects-status">{error}</p>}

      {!loading && !error && (
        <>
          <ul className="projects-list">
            {visibleRepos.map((repo) => (
              <li key={repo.id} className={repo === featured ? "project-featured" : undefined}>
                <a href={repo.html_url} target="_blank" rel="noreferrer" className="project">
                  <div className="project-main">
                    {repo.language && <span className="project-meta">{repo.language}</span>}
                    <h3>{repo.name}</h3>
                    {repo.description && <p>{repo.description}</p>}
                  </div>

                  <div className="project-side">
                    <time dateTime={repo.updated_at}>{dateFormat.format(new Date(repo.updated_at))}</time>
                    {repo.stargazers_count > 0 && <span>★ {repo.stargazers_count}</span>}
                  </div>
                </a>
              </li>
            ))}
          </ul>

          {hasMore && (
            <button
              type="button"
              className="projects-more"
              onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
            >
              Load more
            </button>
          )}
        </>
      )}
    </section>
  );
}

export default Projects;
