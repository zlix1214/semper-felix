import { ImageResponse } from "next/og";
import { Glyph } from "@/components/Glyph";
import { formatDate } from "@/lib/format";
import { ogFonts, ogSize } from "@/lib/og";
import { getPost } from "@/lib/posts";
import { readingMinutes } from "@/lib/reading";
import { site } from "@/lib/site";

export const alt = "文章標題與這篇文章的三角形圖形";
export const size = ogSize;
export const contentType = "image/png";

/** An article's poster: its own shape, its title, the date. */
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getPost(slug);
  const title = post?.title ?? site.name;
  const date = post ? formatDate(post.date) : "";
  const fonts = await ogFonts({ display: `${site.name}${date}`, serif: title });

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 60,
          background: "#0b0b0b",
        }}
      >
        <div style={{ display: "flex" }}>
          {post && <Glyph id={post.id} minutes={readingMinutes(post.blocks)} scale={1.4} />}
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "block",
              lineClamp: 2,
              fontSize: 64,
              lineHeight: 1.35,
              fontWeight: 700,
              color: "#f2f2f2",
              fontFamily: "Noto Serif TC",
            }}
          >
            {title}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 28, fontSize: 48, lineHeight: 1, fontFamily: "League Gothic" }}>
            <span style={{ color: "#c6ff3d" }}>{date}</span>
            <span style={{ color: "#f2f2f2" }}>{site.name}</span>
          </div>
        </div>
      </div>
    ),
    { ...size, fonts },
  );
}
