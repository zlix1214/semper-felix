import { cacheLife } from "next/cache";

export const ogSize = { width: 1200, height: 630 };

/**
 * Share images need font files of their own. Google Fonts can send just the
 * characters we use, which keeps the Chinese font small. If it can't be
 * reached, the image falls back to a built-in font rather than failing the build.
 */
async function loadFont(family: string, text: string): Promise<ArrayBuffer | null> {
  "use cache";
  cacheLife("max");
  try {
    const css = await (
      await fetch(`https://fonts.googleapis.com/css2?family=${family}&text=${encodeURIComponent(text)}`)
    ).text();
    const url = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];
    if (!url) return null;
    const res = await fetch(url);
    return res.ok ? await res.arrayBuffer() : null;
  } catch {
    return null;
  }
}

export async function ogFonts({ display, serif }: { display: string; serif: string }) {
  const [league, noto] = await Promise.all([
    loadFont("League+Gothic", display),
    loadFont("Noto+Serif+TC:wght@700", serif),
  ]);
  return [
    ...(league ? [{ name: "League Gothic", data: league, weight: 400 as const }] : []),
    ...(noto ? [{ name: "Noto Serif TC", data: noto, weight: 700 as const }] : []),
  ];
}
