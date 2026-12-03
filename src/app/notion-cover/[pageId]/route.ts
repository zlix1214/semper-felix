import { fetchNotionCoverUrl, notionWorksConfigured } from "@/lib/notion";

/** A work's screenshot. Like /notion-image: Notion's own links expire after an hour. */
export async function GET(_req: Request, ctx: RouteContext<"/notion-cover/[pageId]">) {
  const { pageId } = await ctx.params;
  if (!notionWorksConfigured() || !/^[0-9a-f-]{32,36}$/i.test(pageId)) {
    return new Response("Not found", { status: 404 });
  }
  const url = await fetchNotionCoverUrl(pageId);
  if (!url) return new Response("Not found", { status: 404 });
  return Response.redirect(url, 302);
}
