import { growGlyph } from "@/lib/glyph";

/** An article's own triangle shape. Plain hex colors, so share images can draw it too. */
export function Glyph({
  id,
  minutes,
  scale = 1,
  className,
}: {
  id: string;
  minutes: number;
  scale?: number;
  className?: string;
}) {
  const { cells, width, height } = growGlyph(id, minutes);
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width={width * scale}
      height={height * scale}
      className={className}
      aria-hidden="true"
    >
      {cells.map((c, i) => (
        <polygon
          key={i}
          points={c.points}
          fill={c.fill === "acid" ? "#c6ff3d" : c.fill === "paper" ? "#f2f2f2" : "none"}
          stroke={c.fill === "line" ? "#f2f2f2" : "none"}
          strokeWidth={1.5}
        />
      ))}
    </svg>
  );
}
