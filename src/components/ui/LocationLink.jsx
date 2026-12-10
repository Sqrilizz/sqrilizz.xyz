import { ArrowUpRight } from "lucide-react";

const MAPS_URL = "https://maps.google.com/?q=Tallinn%2C%20Estonia";

function EstoniaFlag() {
  return (
    <svg
      width="12"
      height="8"
      viewBox="0 0 13 9"
      aria-hidden="true"
      className="shrink-0 overflow-hidden rounded-[1px]"
    >
      <rect width="13" height="3" fill="#0072CE" />
      <rect y="3" width="13" height="3" fill="#101014" />
      <rect y="6" width="13" height="3" fill="#F5F6F8" />
    </svg>
  );
}

export default function LocationLink({
  label,
  place,
  meta,
  variant = "text",
  className = "",
}) {
  const isChip = variant === "chip";

  return (
    <a
      href={MAPS_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${place || label} — open in maps`}
      className={`group relative transition-colors ${
        isChip
          ? `inline-flex items-center gap-1 rounded-md border border-zinc-800 bg-zinc-900/70 px-[6px] py-[1px] font-mono text-[11.5px] leading-[16px] align-baseline hover:border-zinc-700 hover:text-zinc-100 ${className}`
          : `inline-flex items-center hover:text-zinc-300 ${className}`
      }`}
    >
      {isChip && <EstoniaFlag />}
      <span
        className={
          isChip
            ? undefined
            : "underline decoration-zinc-700 decoration-dotted underline-offset-4 transition-colors group-hover:decoration-zinc-500"
        }
      >
        {label}
      </span>

      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-full left-0 z-30 mb-2 flex translate-y-1 items-center gap-2 whitespace-nowrap rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 font-sans text-[11px] text-zinc-200 opacity-0 shadow-xl transition-all duration-150 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100"
      >
        <EstoniaFlag />
        {place || label}
        {meta && (
          <span className="font-mono text-[10px] tabular-nums text-zinc-400">
            {meta}
          </span>
        )}
        <ArrowUpRight size={10} className="text-zinc-500" />
      </span>
    </a>
  );
}
