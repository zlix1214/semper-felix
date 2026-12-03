import { ImageResponse } from "next/og";
import { Monster } from "@/components/Monster";
import { ogFonts, ogSize } from "@/lib/og";
import { site } from "@/lib/site";

export const alt = `${site.name}：小怪獸坐在名字上`;
export const size = ogSize;
export const contentType = "image/png";

/** The front cover as a poster: empty sky, the name as ground, the monster on the X. */
export default async function Image() {
  const fonts = await ogFonts({ display: site.name, serif: site.tagline });
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#0b0b0b" }}>
        <div style={{ position: "absolute", left: 60, top: 56, fontSize: 38, color: "#c6ff3d", fontFamily: "Noto Serif TC" }}>
          {site.tagline}
        </div>
        <div style={{ position: "absolute", left: 60, top: 366, fontSize: 280, lineHeight: 0.8, color: "#f2f2f2", fontFamily: "League Gothic", whiteSpace: "nowrap" }}>
          {site.name}
        </div>
        <div style={{ position: "absolute", left: 1016, top: 230, display: "flex" }}>
          <Monster animated={false} width={140} />
        </div>
      </div>
    ),
    { ...size, fonts },
  );
}
