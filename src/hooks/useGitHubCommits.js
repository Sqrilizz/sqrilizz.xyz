import { useEffect, useState } from "react";

const USERNAME = "Sqrilizz";
const CACHE_COMMITS_KEY = "github_recent_commits_v8";
const CACHE_TTL_MS = 60 * 60 * 1000;

function getCachedCommits() {
  try {
    const raw = localStorage.getItem(CACHE_COMMITS_KEY);
    if (!raw) return null;
    const { timestamp, data } = JSON.parse(raw);
    if (Date.now() - timestamp > CACHE_TTL_MS) return null;
    return data;
  } catch {
    return null;
  }
}

function setCachedCommits(data) {
  try {
    localStorage.setItem(
      CACHE_COMMITS_KEY,
      JSON.stringify({ timestamp: Date.now(), data }),
    );
  } catch {}
}

export function useGitHubCommits() {
  const [commits, setCommits] = useState([]);

  useEffect(() => {
    const cached = getCachedCommits();
    if (Array.isArray(cached) && cached.length > 0) {
      setCommits(cached);
      return;
    }

    const controller = new AbortController();
    fetch(
      `https://api.github.com/search/commits?q=${encodeURIComponent(`author:${USERNAME}`)}&sort=committer-date&order=desc&per_page=10`,
      {
        headers: { Accept: "application/vnd.github+json" },
        signal: controller.signal,
      },
    )
      .then((response) => {
        if (!response.ok) throw new Error("Commits API error");
        return response.json();
      })
      .then((data) => {
        const recentCommits = (Array.isArray(data.items) ? data.items : [])
          .filter(
            (commit) =>
              commit.author?.login?.toLowerCase() ===
                USERNAME.toLowerCase() &&
              commit.repository?.full_name &&
              commit.repository?.html_url,
          )
          .map((commit) => ({
            repo: commit.repository.name,
            repoFullName: commit.repository.full_name,
            repoUrl: commit.repository.html_url,
            message: (commit.commit?.message || "").split("\n")[0],
            date:
              commit.commit?.committer?.date ||
              commit.commit?.author?.date,
            url: commit.html_url,
          }))
          .filter((commit) => commit.message && commit.date)
          .sort((first, second) => new Date(second.date) - new Date(first.date))
          .slice(0, 10);

        if (controller.signal.aborted || recentCommits.length === 0) return;
        setCommits(recentCommits);
        setCachedCommits(recentCommits);
      })
      .catch(() => {});

    return () => controller.abort();
  }, []);

  return commits;
}
