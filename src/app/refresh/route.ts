import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { POSTS_TAG } from "@/lib/posts";

/**
 * Felix's private "update now" link: drops the cached posts and opens /writing,
 * which then reads Notion afresh.
 *
 *   on this computer (npm run dev):  /refresh
 *   on the live site:                /refresh?key=<REFRESH_KEY>
 *
 * Without the right key the live site answers 404, as if the page didn't exist.
 */
export async function GET(request: Request) {
  const key = new URL(request.url).searchParams.get("key") ?? "";
  if (process.env.NODE_ENV !== "development" && !keyMatches(key)) {
    return new Response("Not found", { status: 404 });
  }

  // expire: 0 → the very next page view waits for fresh posts instead of showing old ones.
  revalidateTag(POSTS_TAG, { expire: 0 });
  return new Response(null, {
    status: 303,
    headers: { Location: "/writing", "Cache-Control": "no-store" },
  });
}

function keyMatches(key: string) {
  const expected = Buffer.from(process.env.REFRESH_KEY ?? "");
  const given = Buffer.from(key);
  return expected.length > 0 && given.length === expected.length && timingSafeEqual(given, expected);
}
