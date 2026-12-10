import { motion } from "framer-motion";
import { SiDiscord } from "react-icons/si";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  DISCORD_CONFIG,
  getMainActivity,
  getActivityImageUrl,
} from "../../config/discord";

function useElapsed(timestamp) {
  const [elapsed, setElapsed] = useState("");

  useEffect(() => {
    if (!timestamp || !Number.isFinite(timestamp)) {
      setElapsed("");
      return;
    }

    const update = () => {
      const diff = Date.now() - timestamp;
      const seconds = Math.floor(diff / 1000) % 60;
      const minutes = Math.floor(diff / 60000) % 60;
      const hours = Math.floor(diff / 3600000);
      setElapsed(
        hours > 0
          ? `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
          : `${minutes}:${String(seconds).padStart(2, "0")}`,
      );
    };

    update();
    const interval = window.setInterval(update, 1000);
    return () => window.clearInterval(interval);
  }, [timestamp]);

  return elapsed;
}

export default function DiscordPresence() {
  const { t } = useTranslation();
  const [status, setStatus] = useState("offline");
  const [activity, setActivity] = useState(null);
  const [activityImage, setActivityImage] = useState(null);
  const [spotify, setSpotify] = useState(null);
  const activityElapsed = useElapsed(activity?.timestamps?.start);
  const spotifyElapsed = useElapsed(spotify?.timestamps?.start);
  const statusColors = {
    online: "bg-emerald-400",
    idle: "bg-amber-400",
    dnd: "bg-red-400",
    offline: "bg-zinc-600",
  };
  const statusLabels = {
    online: "statusOnline",
    idle: "statusIdle",
    dnd: "statusDnd",
    offline: "statusOffline",
  };

  useEffect(() => {
    let socket = null;
    let heartbeatInterval = null;
    let reconnectTimeout = null;
    let disposed = false;

    const clearHeartbeat = () => {
      if (heartbeatInterval) window.clearInterval(heartbeatInterval);
      heartbeatInterval = null;
    };

    const scheduleReconnect = () => {
      if (disposed || reconnectTimeout) return;
      reconnectTimeout = window.setTimeout(() => {
        reconnectTimeout = null;
        connect();
      }, 5000);
    };

    const connect = () => {
      if (disposed) return;

      try {
        socket = new WebSocket(DISCORD_CONFIG.LANYARD_WS);
      } catch {
        scheduleReconnect();
        return;
      }

      socket.onopen = () => {
        if (disposed || socket.readyState !== WebSocket.OPEN) return;
        socket.send(
          JSON.stringify({
            op: 2,
            d: { subscribe_to_id: DISCORD_CONFIG.USER_ID },
          }),
        );
      };

      socket.onmessage = (event) => {
        if (disposed) return;

        let data;
        try {
          data = JSON.parse(event.data);
        } catch {
          return;
        }

        switch (data.op) {
          case 1:
            clearHeartbeat();
            heartbeatInterval = window.setInterval(() => {
              if (socket?.readyState === WebSocket.OPEN) {
                socket.send(JSON.stringify({ op: 3 }));
              }
            }, Math.max(data.d?.heartbeat_interval || 1000, 1000));
            break;
          case 0:
            if (data.t === "INIT_STATE" || data.t === "PRESENCE_UPDATE") {
              const presence = data.d;
              setStatus(presence.discord_status);

              const mainActivity = getMainActivity(presence.activities);
              setActivity(mainActivity);

              if (mainActivity) {
                let imageUrl = getActivityImageUrl(
                  mainActivity,
                  "large",
                  128,
                );
                if (imageUrl?.includes("pd.premid.app")) {
                  imageUrl = `https://wsrv.nl/?url=${encodeURIComponent(imageUrl)}&w=128&h=128&fit=cover`;
                }
                setActivityImage(imageUrl);
              } else {
                setActivityImage(null);
              }

              setSpotify(
                presence.listening_to_spotify ? presence.spotify : null,
              );
              window.dispatchEvent(
                new CustomEvent("discord-update", { detail: presence }),
              );
            }
            break;
          default:
            break;
        }
      };

      socket.onclose = () => {
        clearHeartbeat();
        scheduleReconnect();
      };
    };

    connect();

    return () => {
      disposed = true;
      if (reconnectTimeout) window.clearTimeout(reconnectTimeout);
      clearHeartbeat();
      socket?.close();
    };
  }, []);

  const statusLabel = t(statusLabels[status] || statusLabels.offline);
  const statusDot = (
    <span
      role="img"
      aria-label={statusLabel}
      title={statusLabel}
      className={`h-1.5 w-1.5 shrink-0 rounded-full ${
        statusColors[status] || statusColors.offline
      }`}
    />
  );

  if (!spotify && !activity) {
    return (
      <div className="rounded-xl border border-zinc-800/70 bg-zinc-900/40 p-3.5">
        <div className="flex items-center gap-3">
          <SiDiscord className="text-zinc-500" size={18} aria-hidden="true" />
          <span className="flex-1 text-sm text-zinc-400">
            {t("nothingPlaying")}
          </span>
          {statusDot}
        </div>
      </div>
    );
  }

  if (spotify) {
    return (
      <motion.div
        className="rounded-xl border border-zinc-800/70 bg-zinc-900/40 p-3.5"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <svg
              className="h-4 w-4 text-green-500"
              fill="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
            </svg>
            <span className="text-xs text-green-400">
              {t("listeningSpotify")}
            </span>
          </div>
          {statusDot}
        </div>
        <div className="flex items-center gap-3">
          {spotify.album_art_url && (
            <img
              src={spotify.album_art_url}
              alt={spotify.album}
              width="48"
              height="48"
              loading="lazy"
              className="h-12 w-12 rounded-lg bg-zinc-800 object-cover"
            />
          )}
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-white">
              {spotify.song}
            </p>
            <p className="truncate text-xs text-zinc-400">
              {spotify.artist}
            </p>
            {spotifyElapsed && (
              <p className="mt-0.5 font-mono text-[11px] text-zinc-400">
                {spotifyElapsed} {t("elapsed")}
              </p>
            )}
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="relative rounded-xl border border-zinc-800/70 bg-zinc-900/40 p-3.5"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <span className="absolute right-3.5 top-3.5">{statusDot}</span>
      <div className="flex items-center gap-3">
        {activityImage ? (
          <img
            src={activityImage}
            alt={activity.name}
            width="48"
            height="48"
            loading="lazy"
            className="h-12 w-12 rounded-lg bg-zinc-800 object-cover"
          />
        ) : (
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-zinc-800">
            <SiDiscord className="text-zinc-500" size={20} aria-hidden="true" />
          </div>
        )}
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-white">
            {activity.name}
          </p>
          {activity.details && (
            <p className="truncate text-xs text-zinc-400">
              {activity.details}
            </p>
          )}
          {activity.state && (
            <p className="truncate text-xs text-zinc-400">{activity.state}</p>
          )}
          {activityElapsed && (
            <p className="mt-0.5 font-mono text-[11px] text-zinc-400">
              {activityElapsed} {t("elapsed")}
            </p>
          )}
        </div>
      </div>
    </motion.div>
  );
}
