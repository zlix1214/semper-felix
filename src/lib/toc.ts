import type { Block, RichText } from "@/lib/types";

/** A top-level section of a post or work: one of its biggest headings. */
export type Section = { id: string; text: string };

const plain = (parts: RichText[]) => parts.map((p) => p.text).join("").trim();

/** Id of the n-th section (from 1), shared by the heading and the contents list. */
export const sectionId = (n: number) => `s-${n}`;

/**
 * Which heading size marks a section: the biggest one used at the top level.
 * (LIFE-LOG uses Notion's H2 for sections once its H1 title is dropped.)
 */
export function sectionLevel(blocks: Block[]): number {
  const levels = blocks.flatMap((b) => (b.type === "heading" ? [b.level] : []));
  return levels.length ? Math.min(...levels) : 0;
}

/** The section headings that aren't nested inside anything, in order. */
export function sectionsOf(blocks: Block[]): Section[] {
  const level = sectionLevel(blocks);
  return blocks
    .filter((b) => b.type === "heading" && b.level === level)
    .map((b, i) => ({ id: sectionId(i + 1), text: plain((b as { text: RichText[] }).text) }));
}

/**
 * Notion pages often start with the title again as a heading (LIFE-LOG opens
 * with "Life Log"). The page already shows the title, so drop that repeat.
 */
export function withoutTitleHeading(blocks: Block[], title: string): Block[] {
  const first = blocks[0];
  const same = (a: string) => a.replace(/[\s-]/g, "").toLowerCase();
  if (first?.type === "heading" && same(plain(first.text)) === same(title)) return blocks.slice(1);
  return blocks;
}
