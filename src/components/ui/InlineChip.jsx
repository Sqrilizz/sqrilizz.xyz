const base =
  "inline-flex items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-900/70 px-[6px] py-[1px] font-mono text-[11.5px] leading-[16px] text-zinc-300 align-baseline transition-colors";

export default function InlineChip({
  children,
  href,
  icon: Icon,
  iconColor,
  hint,
}) {
  const content = (
    <>
      {Icon && (
        <Icon
          size={12}
          aria-hidden="true"
          className={iconColor ? undefined : "text-zinc-500"}
          style={iconColor ? { color: iconColor } : undefined}
        />
      )}
      {children}
    </>
  );

  const tooltip = hint && (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute bottom-full left-0 z-30 mb-2 hidden w-max max-w-[240px] translate-y-1 md:block whitespace-normal rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-left font-sans text-[11px] font-normal leading-snug text-zinc-300 opacity-0 shadow-xl transition-all duration-150 group-hover:translate-y-0 group-hover:opacity-100"
    >
      {hint}
    </span>
  );

  const interactive = href ? "group relative" : hint ? "group relative cursor-help" : "";
  const hover = href ? "hover:border-zinc-700 hover:text-zinc-100" : "";

  const body = (
    <>
      {content}
      {tooltip}
    </>
  );

  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={`${interactive} ${base} ${hover}`}
      >
        {body}
      </a>
    );
  }

  return <span className={`${interactive} ${base}`}>{body}</span>;
}
