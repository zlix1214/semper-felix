/**
 * 小怪獸 — placeholder vector. Swap the paths here once the final
 * character is drawn; the rest of the site only uses <Monster />.
 */
export function Monster({
  className = "",
  title = "小怪獸",
  animated = true,
  tone = "acid",
  asleep = false,
  width,
}: {
  className?: string;
  title?: string;
  animated?: boolean;
  /** "acid" = green monster on dark; "ink" = black monster on a green tile. */
  tone?: "acid" | "ink";
  asleep?: boolean;
  /** Fixed size in px, for share images and icons; otherwise size it with className. */
  width?: number;
}) {
  // Plain hex (same as the theme colors), because share images can't read CSS variables.
  const [body, hole] = tone === "acid" ? ["#c6ff3d", "#0b0b0b"] : ["#0b0b0b", "#c6ff3d"];
  const size = width ? { width, height: (width * 142) / 112 } : {};
  return (
    <svg viewBox="36 8 112 142" className={className} role="img" aria-label={title} {...size}>
      {/* horn */}
      <path d="M60 50 C56 34 64 20 80 14 C73 26 72 38 78 50Z" fill={body} />
      {/* tail */}
      <g className={animated ? "monster-tail" : undefined}>
        <path
          d="M96 94 C126 102 136 134 114 140 C96 144 94 122 110 122"
          stroke={body}
          strokeWidth="11"
          fill="none"
          strokeLinecap="round"
        />
      </g>
      {/* body + legs */}
      <circle cx="70" cy="78" r="30" fill={body} />
      <rect x="54" y="102" width="7" height="22" rx="3" fill={body} />
      <rect x="76" y="102" width="7" height="22" rx="3" fill={body} />
      {/* eye */}
      {asleep ? (
        <path d="M52 75 Q61 83 70 75" stroke={hole} strokeWidth="4" fill="none" strokeLinecap="round" />
      ) : (
        <g className={animated ? "monster-eye" : undefined}>
          <circle cx="62" cy="74" r="9" fill={hole} />
          <circle cx="62" cy="74" r="4" fill={body} />
        </g>
      )}
    </svg>
  );
}
