import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Blocks } from "@/components/Blocks";
import { Glyph } from "@/components/Glyph";
import { ReadingProgress } from "@/components/ReadingProgress";
import { Toc } from "@/components/Toc";
import { Pointer, Shell } from "@/components/Shell";
import { formatDate } from "@/lib/format";
import { getAllPosts, getPost } from "@/lib/posts";
import { readingMinutes } from "@/lib/reading";
import { sectionsOf, withoutTitleHeading } from "@/lib/toc";
import type { PostMeta } from "@/lib/types";

export async function generateStaticParams() {
  const posts = await getAllPosts();
  // Cache Components needs at least one entry; an unknown slug just 404s.
  return posts.length ? posts.map((p) => ({ slug: p.slug })) : [{ slug: "_" }];
}

export async function generateMetadata(props: PageProps<"/writing/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const post = await getPost(slug);
  return { title: post?.title ?? "Write" };
}

async function Article({ params }: { params: PageProps<"/writing/[slug]">["params"] }) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  // Posts are newest first: the one after this is older, the one before is newer.
  const all = await getAllPosts();
  const i = all.findIndex((p) => p.slug === slug);
  const older = all[i + 1] ?? null;
  const newer = i > 0 ? all[i - 1] : null;

  const minutes = readingMinutes(post.blocks);
  const blocks = withoutTitleHeading(post.blocks, post.title);
  const sections = sectionsOf(blocks);
  const [year, ...monthDay] = formatDate(post.date).split(".");

  return (
    // Wide screens: a sticky side column for the details, and a reading column
    // capped at a comfortable line length. Phones: one column.
    <div className="lg:grid lg:grid-cols-[11rem_minmax(0,46rem)] lg:justify-center lg:gap-16 xl:gap-24">
      <aside className="lg:sticky lg:top-12 lg:self-start">
        {/* Phones and tablets: one line of details */}
        <p className="font-mono text-xs text-mute sm:text-sm lg:hidden">
          <Link href="/writing" className="link">
            ← write
          </Link>
          <span className="mx-2">·</span>
          <span className="text-acid">{formatDate(post.date)}</span>
          {post.tags.length > 0 && (
            <>
              <span className="mx-2">·</span>
              {post.tags.join(" · ")}
            </>
          )}
          <span className="mx-2">·</span>約 {minutes} 分鐘
        </p>

        {/* Wide screens: the date set large, details stacked under it */}
        <div className="hidden space-y-6 lg:block">
          <Link href="/writing" className="link font-mono text-sm text-mute">
            ← write
          </Link>
          {/* The display face's capitals rise above its tight line box: leave room for them. */}
          <div className="pt-4">
            <p className="font-display text-7xl leading-[0.85] text-acid">{monthDay.join(".")}</p>
            <p className="mt-2 font-mono text-sm text-mute">{year}</p>
          </div>
          <dl className="space-y-4 font-mono text-xs">
            {post.tags.length > 0 && (
              <div>
                <dt className="text-mute">tags</dt>
                <dd className="mt-1 text-paper">{post.tags.join(" · ")}</dd>
              </div>
            )}
            <div>
              <dt className="text-mute">reading</dt>
              <dd className="mt-1 text-paper">約 {minutes} 分鐘</dd>
            </div>
          </dl>
          <Toc sections={sections} className="pt-4" />
        </div>
      </aside>

      <div>
        <article id="article">
          <Glyph id={post.id} minutes={minutes} className="mt-8 h-auto max-w-full lg:mt-0" />
          <h1 className="mt-8 text-3xl leading-snug font-bold text-paper sm:text-4xl lg:mt-10 lg:text-5xl lg:leading-snug">
            {post.title}
          </h1>
          <div className="mt-10 lg:mt-14">
            <Blocks blocks={blocks} />
          </div>
        </article>

        <nav aria-label="上一篇與下一篇" className="mt-24 grid grid-cols-2 items-start gap-8">
          <Neighbour post={older} dir="left" label="previous" empty="（第一篇）" />
          <Neighbour post={newer} dir="right" label="next" empty="（最新一篇）" />
        </nav>
      </div>

      <ReadingProgress targetId="article" />
    </div>
  );
}

function Neighbour({
  post,
  dir,
  label,
  empty,
}: {
  post: PostMeta | null;
  dir: "left" | "right";
  label: string;
  empty: string;
}) {
  const align = dir === "right" ? "text-right items-end" : "items-start";
  const head = (
    <span className="flex items-center gap-2 font-mono text-xs text-mute">
      {dir === "left" && <Pointer dir="left" />}
      {label}
      {dir === "right" && <Pointer dir="right" />}
    </span>
  );

  if (!post) {
    return (
      <div className={`flex flex-col gap-2 ${align}`}>
        {head}
        <span className="text-sm text-[#555]">{empty}</span>
      </div>
    );
  }
  return (
    <Link href={`/writing/${post.slug}`} className={`group flex flex-col gap-2 ${align}`}>
      {head}
      <span className="text-sm text-paper transition-colors group-hover:text-acid sm:text-base">
        {post.title}
      </span>
    </Link>
  );
}

export default function PostPage(props: PageProps<"/writing/[slug]">) {
  return (
    <Shell active="writing">
      <main className="mx-auto max-w-[40rem] px-5 pt-10 pb-24 sm:px-8 sm:pt-16 lg:max-w-none lg:px-16 lg:pt-20">
        <Suspense fallback={<p className="font-mono text-xs text-mute">loading…</p>}>
          <Article params={props.params} />
        </Suspense>
      </main>
    </Shell>
  );
}
