import { cacheLife, cacheTag } from "next/cache";
import { fetchNotionPost, fetchNotionPosts, notionConfigured } from "./notion";
import { readingMinutes } from "./reading";
import { samplePosts } from "./sample-posts";
import type { Post, PostMeta } from "./types";

/** Everything read from Notion carries this tag, so /refresh can drop it all at once. */
export const POSTS_TAG = "posts";

/** How long posts and works are reused before asking Notion again, in seconds. */
export const CONTENT_LIFE = {
  stale: 300, // a visitor's open tab
  revalidate: 300, // the server: after 5 minutes, the next visit fetches fresh posts in the background
  expire: 86400, // after a day with no visits, the next visit waits for fresh posts
};

const byDateDesc = (a: PostMeta, b: PostMeta) => b.date.localeCompare(a.date);

export async function getAllPosts(): Promise<PostMeta[]> {
  "use cache";
  cacheLife(CONTENT_LIFE);
  cacheTag(POSTS_TAG);

  if (!notionConfigured()) {
    return samplePosts
      .map(({ id, slug, title, date, tags }) => ({ id, slug, title, date, tags }))
      .sort(byDateDesc);
  }
  return (await fetchNotionPosts()).sort(byDateDesc);
}

export async function getPost(slug: string): Promise<Post | null> {
  "use cache";
  cacheLife(CONTENT_LIFE);
  cacheTag(POSTS_TAG);

  if (!notionConfigured()) {
    return samplePosts.find((p) => p.slug === slug) ?? null;
  }
  const meta = (await getAllPosts()).find((p) => p.slug === slug);
  return meta ? fetchNotionPost(meta) : null;
}

/**
 * The newest posts with their reading time, which decides how big each one's
 * triangle shape is. Read a few at a time, to stay within Notion's limit.
 */
export async function getRecentGlyphs(count: number): Promise<(PostMeta & { minutes: number })[]> {
  "use cache";
  cacheLife(CONTENT_LIFE);
  cacheTag(POSTS_TAG);

  const posts = (await getAllPosts()).slice(0, count);
  const out: (PostMeta & { minutes: number })[] = [];
  for (let i = 0; i < posts.length; i += 3) {
    out.push(
      ...(await Promise.all(
        posts.slice(i, i + 3).map(async (p) => {
          const post = await getPost(p.slug);
          return { ...p, minutes: readingMinutes(post?.blocks ?? []) };
        }),
      )),
    );
  }
  return out;
}
