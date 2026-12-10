import { kv } from "@vercel/kv";

export const config = { runtime: "edge" };

const CACHE_KEY = "portfolio:github-repos";
const CACHE_TTL_MS = 60 * 60 * 1000;
const CACHE_TTL_SECONDS = 24 * 60 * 60;
const USERNAME = "Sqrilizz";

const respond = (body, status = 200, headers = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control":
        "public, max-age=0, s-maxage=1800, stale-while-revalidate=86400",
      ...headers,
    },
  });

export default async function handler() {
  let cached = null;
  try {
    cached = await kv.get(CACHE_KEY);
  } catch {}

  if (cached?.data && Date.now() - cached.at < CACHE_TTL_MS) {
    return respond(cached.data, 200, { "X-Cache": "hit" });
  }

  try {
    const headers = {
      Accept: "application/vnd.github+json",
      "User-Agent": "sqrilizz-portfolio",
    };
    if (process.env.GITHUB_TOKEN) {
      headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    }

    const response = await fetch(
      `https://api.github.com/users/${USERNAME}/repos?sort=updated&per_page=100`,
      { headers },
    );

    if (!response.ok) throw new Error(`GitHub responded ${response.status}`);

    const repos = await response.json();
    if (!Array.isArray(repos) || repos.length === 0) {
      throw new Error("Empty repository list");
    }

    try {
      await kv.set(CACHE_KEY, { at: Date.now(), data: repos }, {
        ex: CACHE_TTL_SECONDS,
      });
    } catch {}

    return respond(repos, 200, { "X-Cache": "miss" });
  } catch {
    if (cached?.data) {
      return respond(cached.data, 200, { "X-Cache": "stale" });
    }
    return respond({ error: "repositories unavailable" }, 502);
  }
}
