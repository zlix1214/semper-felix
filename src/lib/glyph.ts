/**
 * Every article grows its own shape out of small triangles: one cell at a time
 * on a triangular grid, in an order fixed by the article's id. Longer articles
 * take more steps, so when a post gets longer its shape keeps growing from the
 * same beginning instead of turning into a different one.
 */

/** How a triangle is drawn: the first in green, the rest as solid or dashed outlines. */
export type Cell = { points: string; line: "acid" | "solid" | "dashed" };
export type GlyphShape = { cells: Cell[]; width: number; height: number };

const ROWS = 3;
const SIDE = 64;
const HALF = SIDE / 2;
const TALL = SIDE * 0.866;

/** Small seeded random generator (FNV-1a hash → mulberry32). */
function random(seed: string) {
  let h = 0x811c9dc5;
  for (const ch of seed) h = Math.imul(h ^ ch.codePointAt(0)!, 0x01000193);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pointsUp = (r: number, c: number) => (r + c) % 2 === 0;

export function growGlyph(id: string, minutes: number): GlyphShape {
  const count = Math.min(16, 5 + minutes);
  const rnd = random(id);
  const taken = new Set<string>();
  const order: { r: number; c: number; line: Cell["line"] }[] = [];
  let edge: [number, number][] = [[1, 100]];

  while (order.length < count) {
    const [r, c] = edge[Math.floor(rnd() * edge.length)];
    const tone = rnd();
    taken.add(`${r},${c}`);
    order.push({ r, c, line: order.length === 0 ? "acid" : tone < 0.7 ? "solid" : "dashed" });
    const next: [number, number][] = [[r, c - 1], [r, c + 1], [pointsUp(r, c) ? r + 1 : r - 1, c]];
    edge = [...edge, ...next].filter(([y, x]) => y >= 0 && y < ROWS && !taken.has(`${y},${x}`));
  }

  const left = Math.min(...order.map((o) => o.c));
  const top = Math.min(...order.map((o) => o.r));
  const right = Math.max(...order.map((o) => o.c));
  const bottom = Math.max(...order.map((o) => o.r));

  const cells = order.map(({ r, c, line }) => {
    const x = (c - left) * HALF;
    const y = (r - top) * TALL;
    const corners = pointsUp(r, c)
      ? [[x, y + TALL], [x + SIDE, y + TALL], [x + HALF, y]]
      : [[x, y], [x + SIDE, y], [x + HALF, y + TALL]];
    const mx = x + HALF;
    const my = corners.reduce((sum, p) => sum + p[1], 0) / 3;
    // Pulled in slightly, so each outline stands on its own instead of sharing edges.
    const points = corners
      .map(([px, py]) => `${(mx + (px - mx) * 0.84).toFixed(1)},${(my + (py - my) * 0.84).toFixed(1)}`)
      .join(" ");
    return { points, line };
  });

  return { cells, width: (right - left) * HALF + SIDE, height: (bottom - top + 1) * TALL };
}
