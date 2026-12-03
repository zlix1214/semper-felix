import { cacheLife, cacheTag } from "next/cache";
import { fetchNotionBlocks, fetchNotionWorks, notionWorksConfigured } from "./notion";
import { CONTENT_LIFE, POSTS_TAG } from "./posts";
import type { Block, Work } from "./types";

// Shown until the Notion table is connected (NOTION_WORK_DATABASE_ID).
const sampleWorks: (Omit<Work, "no"> & { story: string[] })[] = [
  {
    id: "life-log",
    slug: "life-log",
    title: "LIFE-LOG",
    summary: "記錄每一天的小工具。為自己做的第一個作品。",
    year: "2026 —",
    type: "PWA",
    stack: "React · Vite · Supabase",
    link: null,
    cover: null,
    story: [
      "為什麼做它、它解決了什麼。（這段之後換成你自己的話。）",
      "做的過程中最喜歡的一個細節。",
    ],
  },
];

/** Pictures kept in /public, used while a work's 截圖 column in Notion is empty. */
const LOCAL_COVERS: Record<string, string> = {
  "life-log": "/life-log.webp",
};

/** Newest first. Numbers count up from the oldest, so a work keeps its number as more are added. */
export async function getAllWorks(): Promise<Work[]> {
  "use cache";
  cacheLife(CONTENT_LIFE);
  cacheTag(POSTS_TAG);

  const list = notionWorksConfigured()
    ? await fetchNotionWorks()
    : sampleWorks.map((sample) => {
        const { story, ...work } = sample;
        void story;
        return work;
      });
  return list.map((w, i) => ({
    ...w,
    cover: w.cover ?? LOCAL_COVERS[w.slug] ?? null,
    no: String(list.length - i).padStart(2, "0"),
  }));
}

export async function getWork(slug: string): Promise<(Work & { blocks: Block[] }) | null> {
  "use cache";
  cacheLife(CONTENT_LIFE);
  cacheTag(POSTS_TAG);

  const work = (await getAllWorks()).find((w) => w.slug === slug);
  if (!work) return null;
  if (notionWorksConfigured()) return { ...work, blocks: await fetchNotionBlocks(work.id) };

  const story = sampleWorks.find((w) => w.slug === slug)?.story ?? [];
  return { ...work, blocks: story.map((text) => ({ type: "paragraph", text: [{ text }] })) };
}
