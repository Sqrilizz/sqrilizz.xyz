import { ArrowUpRight, Music2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useMusicTrack } from "../../hooks/useMusicTrack";
import {
  useActiveLyricIndex,
  useSyncedLyrics,
} from "../../hooks/useSyncedLyrics";

const ROW_HEIGHT = 34;
const WINDOW_ROWS = 5;
const CENTER_ROW = 2;

const maskStyle = {
  maskImage:
    "linear-gradient(to bottom, transparent, black 14%, black 86%, transparent)",
  WebkitMaskImage:
    "linear-gradient(to bottom, transparent, black 14%, black 86%, transparent)",
};

export default function NowPlayingLyrics() {
  const { t } = useTranslation();
  const track = useMusicTrack();
  const lines = useSyncedLyrics(track);
  const activeIndex = useActiveLyricIndex(lines, track?.start);
  const line = lines[activeIndex]?.text || "";

  if (!track || (!track.music && !line)) return null;

  const center = Math.min(
    Math.max(activeIndex, 0),
    Math.max(lines.length - 1, 0),
  );
  const first = Math.max(center - CENTER_ROW, 0);
  const shift = (CENTER_ROW - (center - first)) * ROW_HEIGHT;
  const visible = lines.slice(first, first + WINDOW_ROWS + 2);

  const geniusUrl = `https://genius.com/search?q=${encodeURIComponent(
    `${track.song} ${track.artist}`.trim(),
  )}`;

  return (
    <div className="mt-3 rounded-xl border border-zinc-800/70 bg-zinc-900/40 p-3.5">
      <div className="flex items-center gap-2">
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-zinc-400">
          <Music2 size={12} aria-hidden="true" />
          {t("nowPlaying")}
        </span>
        <a
          href={geniusUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="ml-auto inline-flex items-center gap-0.5 font-mono text-[11px] text-zinc-500 transition-colors hover:text-zinc-300"
        >
          genius
          <ArrowUpRight size={10} aria-hidden="true" />
        </a>
      </div>

      <p className="mt-2 truncate text-center font-mono text-[12px] text-zinc-400">
        {track.song}
        {track.artist && (
          <span className="text-zinc-600"> — {track.artist}</span>
        )}
      </p>

      {line && (
        <div
          className="relative mt-3 overflow-hidden"
          style={{ height: ROW_HEIGHT * WINDOW_ROWS, ...maskStyle }}
        >
          <div
            className="transition-transform duration-500 ease-out"
            style={{ transform: `translateY(${shift}px)` }}
          >
            {visible.map((entry, position) => {
              const distance = Math.abs(first + position - center);
              return (
                <p
                  key={`${entry.t}-${first + position}`}
                  style={{ height: ROW_HEIGHT }}
                  className={`line-clamp-2 text-center text-[13px] leading-[17px] transition-all duration-500 motion-reduce:transition-none ${
                    distance === 0
                      ? "font-medium text-zinc-100"
                      : distance === 1
                        ? "text-zinc-500"
                        : "text-zinc-700 blur-[1px]"
                  }`}
                >
                  {entry.text}
                </p>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
