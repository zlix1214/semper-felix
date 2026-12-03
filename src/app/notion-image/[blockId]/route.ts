import { fetchNotionImageUrl, notionConfigured } from "@/lib/notion";

/**
 * Notion-hosted images come with signed URLs that expire after an hour,
 * so articles point here and we redirect to a freshly signed URL.
 */
export async function GET(_req: Request, ctx: RouteContext<"/notion-image/[blockId]">) {
  const { blockId } = await ctx.params;
  if (!notionConfigured() || !/^[0-9a-f-]{32,36}$/i.test(blockId)) {
    return new Response("Not found", { status: 404 });
  }
  const url = await fetchNotionImageUrl(blockId);
  if (!url) return new Response("Not found", { status: 404 });
  return Response.redirect(url, 302);
}
