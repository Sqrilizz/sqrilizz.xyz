import { useEffect, useState } from "react";
import { DISCORD_CONFIG } from "../config/discord";

const MUSIC_APPS = /music|soundcloud|deezer|tidal|spotify/i;

const cleanTitle = (value = "") =>
  value
    .replace(
      /\s*[([][^)\]]*\b(official|video|audio|lyrics?|visuali[sz]er|m\/v|mv|remaster(ed)?|prod\.)\b[^)\]]*[)\]]/gi,
      "",
    )
    .replace(/\s{2,}/g, " ")
    .trim();

const cleanArtist = (value = "") =>
  value.replace(/\s*[–-]\s*(topic|тема|theme|music)\.?$/i, "").trim();

function pickTrack(presence) {
  if (presence?.listening_to_spotify && presence.spotify) {
    return {
      song: presence.spotify.song,
      artist: presence.spotify.artist,
      start: presence.spotify.timestamps?.start,
      source: "Spotify",
      music: true,
    };
  }

  const activities = presence?.activities || [];
  const musicActivity = activities.find((activity) =>
    MUSIC_APPS.test(activity.name || ""),
  );
  const activity =
    musicActivity || activities.find((item) => item.name === "YouTube");
  if (!activity) return null;

  const song = cleanTitle(activity.details || "");
  if (!song) return null;

  return {
    song,
    artist: cleanArtist(activity.state || ""),
    start: activity.timestamps?.start,
    source: activity.name,
    music: Boolean(musicActivity),
  };
}

export function useMusicTrack() {
  const [track, setTrack] = useState(null);

  useEffect(() => {
    const apply = (presence) => setTrack(pickTrack(presence));

    const onUpdate = (event) => apply(event.detail);
    window.addEventListener("discord-update", onUpdate);

    let cancelled = false;
    fetch(`${DISCORD_CONFIG.LANYARD_API}${DISCORD_CONFIG.USER_ID}`)
      .then((response) => (response.ok ? response.json() : null))
      .then((payload) => {
        if (!cancelled && payload?.data) apply(payload.data);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      window.removeEventListener("discord-update", onUpdate);
    };
  }, []);

  return track;
}
