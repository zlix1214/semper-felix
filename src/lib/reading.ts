import type { Block, RichText } from "./types";

const text = (parts: RichText[]) => parts.map((p) => p.text).join("");

/**
 * Rough reading time in minutes. Chinese is read at ~400 characters a minute;
 * Latin words count as ~2 characters' worth each so mixed text stays sensible.
 */
export function readingMinutes(blocks: Block[]): number {
  const all = allText(blocks);
  const cjk = (all.match(/[㐀-鿿぀-ヿ]/g) ?? []).length;
  const words = (all.replace(/[㐀-鿿぀-ヿ]/g, " ").match(/[A-Za-z0-9]+/g) ?? []).length;
  return Math.max(1, Math.round((cjk + words * 2) / 400));
}

function allText(blocks: Block[]): string {
  return blocks
    .map((b) => {
      switch (b.type) {
        case "bulleted":
        case "numbered":
          return b.items.map((item) => `${text(item.text)} ${allText(item.children)}`).join(" ");
        case "table":
          return b.rows.flat().map(text).join(" ");
        case "columns":
          return b.columns.map(allText).join(" ");
        case "code":
          return b.code.slice(0, 400); // skimmed, not read
        default:
          return `${"text" in b ? text(b.text) : ""} ${"children" in b ? allText(b.children) : ""}`;
      }
    })
    .join(" ");
}
