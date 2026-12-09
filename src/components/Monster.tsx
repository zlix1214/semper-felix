/**
 * 小怪獸: one horn, a round body, one eye, two legs with little feet (toes
 * point the way it faces, to the left). No tail.
 *
 * Drawn in a 37,10 → 103,126 box. Its feet touch the bottom at y = 124, and
 * the middle of the body is at x = 70. Plain hex colors (the theme's), because
 * share images can't read CSS variables.
 */
export const MONSTER_BOX = { x: 37, y: 10, width: 66, height: 116, centerX: 70, centerY: 68, feetY: 124 };

// One outline per leg: the leg runs straight down into the foot, no step at the heel.
const leg = (x: number) => `M${x} 100 h7 v24 h-15 a3 3 0 0 1 0 -6 h8 z`;

/**
 * The shapes alone, for drawing the monster inside another SVG. Returns a plain
 * list of SVG elements (no wrapper), because the share-image renderer only
 * accepts built-in SVG elements inside an <svg>.
 */
export function MonsterShapes({
  body,
  hole,
  asleep = false,
  animated = true,
  look = [0, 0],
}: {
  body: string;
  hole: string;
  asleep?: boolean;
  animated?: boolean;
  /** Pupil offset, to make it look somewhere. */
  look?: [number, number];
}) {
  return [
    <path key="horn" d="M60 50 C56 34 64 20 80 14 C73 26 72 38 78 50Z" fill={body} />,
    <circle key="body" cx="70" cy="78" r="30" fill={body} />,
    <path key="legs" d={`${leg(54)} ${leg(76)}`} fill={body} />,
    asleep ? (
      <path key="eye" d="M52 75 Q61 83 70 75" stroke={hole} strokeWidth="4" fill="none" strokeLinecap="round" />
    ) : (
      <g key="eye" className={animated ? "monster-eye" : undefined}>
        <circle cx="62" cy="74" r="9" fill={hole} />
        <circle
          cx="62"
          cy="74"
          r="4"
          fill={body}
          style={{ transform: `translate(${look[0]}px, ${look[1]}px)`, transition: "transform .35s ease" }}
        />
      </g>
    ),
  ];
}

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
  /** "acid" = green monster on dark; "ink" = black monster on green or paper. */
  tone?: "acid" | "ink";
  asleep?: boolean;
  /** Fixed size in px, for share images and icons; otherwise size it with className. */
  width?: number;
}) {
  const [body, hole] = tone === "acid" ? ["#c6ff3d", "#0b0b0b"] : ["#0b0b0b", "#c6ff3d"];
  const { x, y, width: w, height: h } = MONSTER_BOX;
  const size = width ? { width, height: (width * h) / w } : {};
  return (
    <svg viewBox={`${x} ${y} ${w} ${h}`} className={className} role="img" aria-label={title} {...size}>
      {MonsterShapes({ body, hole, asleep, animated })}
    </svg>
  );
}
