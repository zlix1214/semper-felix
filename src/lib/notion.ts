import type { Block, Post, PostMeta, RichText, Work } from "./types";

/**
 * Minimal Notion REST client. No SDK: we only need to query one database
 * and read a page's blocks.
 *
 * Expected database properties (Chinese or English names both work):
 *   title          — the page title (any name)
 *   狀態 / Status   — select, status or checkbox; only "發布"/"Published"/checked pages appear
 *   發布日期 / Date — date
 *   標籤 / Tags     — multi-select
 *   網址名稱 / Slug — text; falls back to the page id
 */

const API = "https://api.notion.com/v1";
const VERSION = "2022-06-28";

const PROPS = {
  status: ["狀態", "Status"],
  date: ["發布日期", "Date"],
  tags: ["標籤", "Tags"],
  slug: ["網址名稱", "Slug"],
  // Works only
  summary: ["一句介紹", "Summary"],
  year: ["年份", "Year"],
  type: ["類型", "Type"],
  stack: ["技術", "Stack"],
  link: ["連結", "Link"],
  cover: ["截圖", "Cover"],
};
const PUBLISHED = ["發布", "已發布", "Published"];

export function notionConfigured() {
  return Boolean(process.env.NOTION_TOKEN && process.env.NOTION_DATABASE_ID);
}

export function notionWorksConfigured() {
  return Boolean(process.env.NOTION_TOKEN && process.env.NOTION_WORK_DATABASE_ID);
}

async function notion<T>(path: string, init?: RequestInit, retries = 4): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${process.env.NOTION_TOKEN}`,
      "Notion-Version": VERSION,
      "Content-Type": "application/json",
    },
  });
  // Notion allows ~3 requests a second; when told to slow down, wait and retry.
  if (res.status === 429 && retries > 0) {
    const seconds = Number(res.headers.get("retry-after")) || 1;
    await new Promise((r) => setTimeout(r, seconds * 1000));
    return notion(path, init, retries - 1);
  }
  if (!res.ok) {
    throw new Error(`Notion ${path} → ${res.status} ${await res.text()}`);
  }
  return res.json() as Promise<T>;
}

/* ---------- Loose Notion shapes (only the fields we read) ---------- */

type NRich = {
  plain_text: string;
  href: string | null;
  annotations: {
    bold: boolean;
    italic: boolean;
    strikethrough: boolean;
    underline: boolean;
    code: boolean;
    color: string;
  };
};

type NProp =
  | { type: "title"; title: NRich[] }
  | { type: "rich_text"; rich_text: NRich[] }
  | { type: "select"; select: { name: string } | null }
  | { type: "status"; status: { name: string } | null }
  | { type: "checkbox"; checkbox: boolean }
  | { type: "date"; date: { start: string } | null }
  | { type: "multi_select"; multi_select: { name: string }[] }
  | { type: "url"; url: string | null }
  | { type: "number"; number: number | null }
  | { type: "files"; files: NFile[] }
  | { type: string };

type NFile = { type: string; file?: { url: string }; external?: { url: string } };

type NPage = {
  id: string;
  parent?: { database_id?: string };
  created_time: string;
  properties: Record<string, NProp>;
};

type NBlock = {
  id: string;
  type: string;
  has_children?: boolean;
  /** Filled in by readChildren for the types in NESTED. */
  children?: NBlock[];
  [key: string]: unknown;
};

type NList<T> = { results: T[]; has_more: boolean; next_cursor: string | null };

/* ---------- Mapping ---------- */

function pick(page: NPage, names: string[]): NProp | undefined {
  for (const name of names) if (page.properties[name]) return page.properties[name];
}

const plain = (rich: NRich[]) => rich.map((r) => r.plain_text).join("");

function toRichText(rich: NRich[]): RichText[] {
  return rich.map((r) => ({
    text: r.plain_text,
    bold: r.annotations.bold,
    italic: r.annotations.italic,
    strike: r.annotations.strikethrough,
    underline: r.annotations.underline,
    code: r.annotations.code,
    mark: r.annotations.color !== "default",
    href: r.href,
  }));
}

function isPublished(page: NPage) {
  const p = pick(page, PROPS.status);
  if (!p) return false;
  if (p.type === "checkbox" && "checkbox" in p) return p.checkbox;
  if (p.type === "select" && "select" in p) return PUBLISHED.includes(p.select?.name ?? "");
  if (p.type === "status" && "status" in p) return PUBLISHED.includes(p.status?.name ?? "");
  return false;
}

/** A property as plain text, whichever of the simple column types it was made as. */
function textOf(p: NProp | undefined): string {
  if (!p) return "";
  if ("title" in p) return plain(p.title).trim();
  if ("rich_text" in p) return plain(p.rich_text).trim();
  if ("select" in p) return p.select?.name ?? "";
  if ("multi_select" in p) return p.multi_select.map((o) => o.name).join(" · ");
  if ("url" in p) return p.url ?? "";
  if ("number" in p) return p.number === null ? "" : String(p.number);
  return "";
}

const titleOf = (page: NPage) =>
  textOf(Object.values(page.properties).find((p) => p.type === "title")) || "Untitled";

const slugOf = (page: NPage) => textOf(pick(page, PROPS.slug)) || page.id.replaceAll("-", "");

function coverFile(page: NPage): NFile | undefined {
  const p = pick(page, PROPS.cover);
  return p && "files" in p ? p.files[0] : undefined;
}

function toWork(page: NPage): Omit<Work, "no"> {
  const file = coverFile(page);
  return {
    id: page.id,
    slug: slugOf(page),
    title: titleOf(page),
    summary: textOf(pick(page, PROPS.summary)),
    year: textOf(pick(page, PROPS.year)),
    type: textOf(pick(page, PROPS.type)),
    stack: textOf(pick(page, PROPS.stack)),
    link: textOf(pick(page, PROPS.link)) || null,
    cover: file ? (file.external?.url ?? `/notion-cover/${page.id}`) : null,
  };
}

function toMeta(page: NPage): PostMeta {
  const dateProp = pick(page, PROPS.date);
  const date =
    (dateProp && "date" in dateProp && dateProp.date?.start) || page.created_time;

  const tagProp = pick(page, PROPS.tags);
  const tags = tagProp && "multi_select" in tagProp ? tagProp.multi_select.map((t) => t.name) : [];

  return {
    id: page.id,
    slug: slugOf(page),
    title: titleOf(page),
    date: date.slice(0, 10),
    tags,
  };
}

/**
 * Block types whose insides we read. Sub-pages and databases are left out on
 * purpose: publishing a post must never publish the private pages inside it.
 */
const NESTED = new Set([
  "paragraph",
  "heading_1",
  "heading_2",
  "heading_3",
  "bulleted_list_item",
  "numbered_list_item",
  "to_do",
  "toggle",
  "quote",
  "callout",
  "table",
  "column_list",
  "column",
]);

function toBlocks(raw: NBlock[]): Block[] {
  const out: Block[] = [];
  for (const b of raw) {
    const data = b[b.type] as { rich_text?: NRich[]; caption?: NRich[]; language?: string } & Record<
      string,
      unknown
    >;
    const text = toRichText(data?.rich_text ?? []);
    const last = out[out.length - 1];
    const inner = b.children ?? [];

    switch (b.type) {
      case "paragraph":
        if (text.length) out.push({ type: "paragraph", text });
        if (inner.length) out.push({ type: "indent", children: toBlocks(inner) });
        break;
      case "heading_1":
      case "heading_2":
      case "heading_3": {
        const level = (Number(b.type.at(-1)) + 1) as 2 | 3 | 4;
        if (inner.length) out.push({ type: "toggle", level, text, children: toBlocks(inner) });
        else out.push({ type: "heading", level, text });
        break;
      }
      case "toggle":
        out.push({ type: "toggle", text, children: toBlocks(inner) });
        break;
      case "bulleted_list_item":
      case "to_do": {
        const item = { text, children: toBlocks(inner) };
        if (last?.type === "bulleted") last.items.push(item);
        else out.push({ type: "bulleted", items: [item] });
        break;
      }
      case "numbered_list_item": {
        const item = { text, children: toBlocks(inner) };
        if (last?.type === "numbered") last.items.push(item);
        else out.push({ type: "numbered", items: [item] });
        break;
      }
      case "quote":
        out.push({ type: "quote", text, children: toBlocks(inner) });
        break;
      case "callout":
        out.push({ type: "callout", text, children: toBlocks(inner) });
        break;
      case "table":
        out.push({
          type: "table",
          rows: inner.map((row) => (row.table_row as { cells: NRich[][] }).cells.map(toRichText)),
          headerRow: Boolean(data.has_column_header),
          headerColumn: Boolean(data.has_row_header),
        });
        break;
      case "column_list":
        out.push({
          type: "columns",
          columns: inner.map((col) => toBlocks(col.children ?? [])),
          widths: inner.map((col) => (col.column as { width_ratio?: number })?.width_ratio ?? 1),
        });
        break;
      case "code":
        out.push({ type: "code", code: plain(data.rich_text ?? []), language: data.language ?? "" });
        break;
      case "image": {
        const isExternal = data.type === "external";
        const src = isExternal
          ? (data.external as { url: string }).url
          : // Notion-hosted file URLs expire after an hour; go through our proxy.
            `/notion-image/${b.id}`;
        out.push({ type: "image", src, caption: toRichText(data.caption ?? []) });
        break;
      }
      case "divider":
        out.push({ type: "divider" });
        break;
      // Other block types (sub-pages, databases, embeds, files…) are skipped.
    }
  }
  return out;
}

/* ---------- Public API ---------- */

/** Published rows of a database. */
async function readDatabase(db: string | undefined): Promise<NPage[]> {
  const pages: NPage[] = [];
  let cursor: string | null = null;
  do {
    const res: NList<NPage> = await notion(`/databases/${db}/query`, {
      method: "POST",
      body: JSON.stringify({ page_size: 100, ...(cursor ? { start_cursor: cursor } : {}) }),
    });
    pages.push(...res.results);
    cursor = res.has_more ? res.next_cursor : null;
  } while (cursor);

  return pages.filter(isPublished);
}

export async function fetchNotionPosts(): Promise<PostMeta[]> {
  return (await readDatabase(process.env.NOTION_DATABASE_ID)).map(toMeta);
}

/** Works, most recently added first. */
export async function fetchNotionWorks(): Promise<Omit<Work, "no">[]> {
  const pages = await readDatabase(process.env.NOTION_WORK_DATABASE_ID);
  return pages.sort((a, b) => b.created_time.localeCompare(a.created_time)).map(toWork);
}

/** Fresh signed URL for a published work's screenshot; nothing for any other page. */
export async function fetchNotionCoverUrl(pageId: string): Promise<string | null> {
  const page = await notion<NPage>(`/pages/${pageId}`);
  const bare = (id?: string) => id?.replaceAll("-", "");
  const isWork = bare(page.parent?.database_id) === bare(process.env.NOTION_WORK_DATABASE_ID);
  if (!isWork || !isPublished(page)) return null;
  const file = coverFile(page);
  return file?.file?.url ?? file?.external?.url ?? null;
}

/** One level of blocks, then everything nested inside them. */
async function readChildren(parentId: string): Promise<NBlock[]> {
  const raw: NBlock[] = [];
  let cursor: string | null = null;
  do {
    const qs: string = cursor ? `&start_cursor=${cursor}` : "";
    const res: NList<NBlock> = await notion(`/blocks/${parentId}/children?page_size=100${qs}`);
    raw.push(...res.results);
    cursor = res.has_more ? res.next_cursor : null;
  } while (cursor);

  // A few at a time, to stay within Notion's request limit.
  const parents = raw.filter((b) => b.has_children && NESTED.has(b.type));
  for (let i = 0; i < parents.length; i += 3) {
    await Promise.all(
      parents.slice(i, i + 3).map(async (b) => {
        b.children = await readChildren(b.id);
      }),
    );
  }
  return raw;
}

export async function fetchNotionBlocks(pageId: string): Promise<Block[]> {
  return toBlocks(await readChildren(pageId));
}

export async function fetchNotionPost(meta: PostMeta): Promise<Post> {
  return { ...meta, blocks: await fetchNotionBlocks(meta.id) };
}

/** Fresh signed URL for a Notion-hosted image block. */
export async function fetchNotionImageUrl(blockId: string): Promise<string | null> {
  const b = await notion<NBlock>(`/blocks/${blockId}`);
  const image = b.image as { type: string; file?: { url: string }; external?: { url: string } };
  return image?.file?.url ?? image?.external?.url ?? null;
}
