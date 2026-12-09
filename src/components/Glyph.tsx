import { growGlyph } from "@/lib/glyph";

/**
 * An article's own triangle shape, drawn in thin lines like a technical drawing:
 * dashed outlines read as hidden edges. Plain hex colors, so share images can
 * draw it too.
 */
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
      {cells.map((cell, i) => (
        <polygon
          key={i}
          points={cell.points}
          fill="none"
          stroke={cell.line === "acid" ? "#c6ff3d" : "#f2f2f2"}
          strokeWidth={cell.line === "acid" ? 2.5 : 1.5}
          strokeDasharray={cell.line === "dashed" ? "4 4" : undefined}
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
}
