import { useEffect, useState } from "react";

const CACHE_PREFIX = "sqrilizz:lyrics:";
const CACHE_TTL_MS = 12 * 60 * 60 * 1000;

const normalize = (value) =>
  (value || "")
    .toLowerCase()
    .replace(/\([^)]*\)|\[[^\]]*\]/g, " ")
    .replace(/[^a-z0-9\u0400-\u04ff]+/g, " ")
    .trim();

function readCache(key) {
  try {
    const raw = localStorage.getItem(CACHE_PREFIX + key);
    if (!raw) return null;
    const entry = JSON.parse(raw);
    if (!entry?.synced || Date.now() - entry.t > CACHE_TTL_MS) return null;
    return entry.synced;
  } catch {
    return null;
  }
}

function writeCache(key, synced) {
  try {
    localStorage.setItem(
      CACHE_PREFIX + key,
      JSON.stringify({ t: Date.now(), synced }),
    );
  } catch {}
}

function parseSynced(raw) {
  const lines = [];

  raw.split("\n").forEach((row) => {
    const stamps = [...row.matchAll(/\[(\d{1,3}):(\d{2})(?:[.:](\d{1,3}))?\]/g)];
    if (!stamps.length) return;

    const text = row.replace(/\[[^\]]*\]/g, "").trim();
    if (!text) return;

    stamps.forEach((stamp) => {
      const fraction = stamp[3] ? Number(`0.${stamp[3]}`) : 0;
      lines.push({
        t: Number(stamp[1]) * 60 + Number(stamp[2]) + fraction,
        text,
      });
    });
  });

  return lines.sort((a, b) => a.t - b.t);
}

function pickResult(results, song, artist) {
  if (!Array.isArray(results) || !results.length) return null;

  const wantTrack = normalize(song);
  const wantArtist = normalize(artist);

  return (
    results
      .map((item) => {
        const trackMatch = wantTrack && normalize(item.trackName) === wantTrack;
        const artistMatch = wantArtist && normalize(item.artistName) === wantArtist;
        return {
          item,
          trackMatch,
          score: (trackMatch ? 2 : 0) + (artistMatch ? 1 : 0),
        };
      })
      .filter((entry) => entry.trackMatch)
      .sort((a, b) => b.score - a.score)[0]?.item || null
  );
}

async function fetchLyrics({ song, artist }, signal) {
  const params = new URLSearchParams({ track_name: song });
  if (artist) params.set("artist_name", artist);

  if (artist) {
    const direct = await fetch(`https://lrclib.net/api/get?${params}`, {
      signal,
    });
    if (direct.ok) return direct.json();
  }

  const response = await fetch(`https://lrclib.net/api/search?${params}`, {
    signal,
  });
  if (!response.ok) return null;

  return pickResult(await response.json(), song, artist);
}

export function useSyncedLyrics(track) {
  const [lines, setLines] = useState([]);
  const song = track?.song;
  const artist = track?.artist;

  useEffect(() => {
    setLines([]);
    if (!song) return undefined;

    const key = `${normalize(artist)}:${normalize(song)}`;
    const cached = readCache(key);
    if (cached) {
      setLines(parseSynced(cached));
      return undefined;
    }

    const controller = new AbortController();
    let cancelled = false;

    fetchLyrics({ song, artist }, controller.signal)
      .then((result) => {
        const synced = result?.syncedLyrics || "";
        if (cancelled || !synced) return;
        writeCache(key, synced);
        setLines(parseSynced(synced));
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [song, artist]);

  return lines;
}

export function useActiveLyricIndex(lines, start) {
  const [index, setIndex] = useState(-1);

  useEffect(() => {
    if (!lines.length || !start) {
      setIndex(-1);
      return undefined;
    }

    const tick = () => {
      const elapsed = (Date.now() - start) / 1000 + 0.4;
      let current = -1;
      for (let i = 0; i < lines.length; i += 1) {
        if (lines[i].t > elapsed) break;
        current = i;
      }
      setIndex(current);
    };

    tick();
    const interval = window.setInterval(tick, 1000);
    return () => window.clearInterval(interval);
  }, [lines, start]);

  return index;
}
