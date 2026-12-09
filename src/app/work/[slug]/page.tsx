import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Blocks } from "@/components/Blocks";
import { PostRows } from "@/components/PostRows";
import { Toc } from "@/components/Toc";
import { Label, Shell } from "@/components/Shell";
import { getAllPosts } from "@/lib/posts";
import { sectionsOf, withoutTitleHeading } from "@/lib/toc";
import { getAllWorks, getWork } from "@/lib/work";

export async function generateStaticParams() {
  const works = await getAllWorks();
  // Cache Components needs at least one entry; an unknown slug just 404s.
  return works.length ? works.map((w) => ({ slug: w.slug })) : [{ slug: "_" }];
}

export async function generateMetadata(props: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  return { title: (await getWork(slug))?.title ?? "Work" };
}

async function WorkDetail({ params }: { params: PageProps<"/work/[slug]">["params"] }) {
  const { slug } = await params;
  const work = await getWork(slug);
  if (!work) notFound();
  const devlog = (await getAllPosts()).filter((p) => p.tags.includes(work.slug));
  const blocks = withoutTitleHeading(work.blocks, work.title);
  const sections = sectionsOf(blocks);

  const meta: [string, React.ReactNode][] = [
    ["year", work.year],
    ["type", work.type],
    ["stack", work.stack],
  ].filter(([, value]) => value) as [string, string][];
  if (work.link) {
    meta.push([
      "link",
      <a key="l" href={work.link} className="hit text-acid hover:underline" target="_blank" rel="noreferrer">
        open ↗
      </a>,
    ]);
  }

  return (
    <>
      <p className="font-mono text-xs text-mute sm:text-sm">
        <Link href="/work" className="link">
          ← work
        </Link>
        <span className="mx-2">·</span>
        <span className="text-acid">{work.no}</span>
      </p>
      <h1 className="mt-3 font-display text-[clamp(5rem,14vw,11rem)] leading-[0.85] text-paper">
        {work.title}
      </h1>

      <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-2 font-mono text-xs sm:text-sm">
        {meta.map(([k, v]) => (
          <div key={k} className="flex gap-3">
            <dt className="text-mute">{k}</dt>
            <dd className="text-paper">{v}</dd>
          </div>
        ))}
      </dl>

      {work.cover && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={work.cover}
          alt={`${work.title} 的畫面`}
          className="mt-10 h-auto max-h-[85dvh] w-full object-contain"
        />
      )}

      {/* Wide screens: the text and its contents list, centred as a pair. Phones: contents first. */}
      <div className="mt-12 lg:grid lg:grid-cols-[minmax(0,46rem)_14rem] lg:justify-center lg:gap-16 xl:gap-24">
        <aside className="mb-12 lg:sticky lg:top-12 lg:order-2 lg:mb-0 lg:self-start">
          <Toc sections={sections} />
        </aside>
        <Blocks blocks={blocks} numbered={sections.length > 1} />
      </div>

      {devlog.length > 0 && (
        <section className="mt-20">
          <Label>dev log</Label>
          <div className="mt-6">
            <PostRows posts={devlog} />
          </div>
        </section>
      )}
    </>
  );
}

export default function WorkDetailPage(props: PageProps<"/work/[slug]">) {
  return (
    <Shell active="work">
      <main className="px-5 pt-10 pb-32 sm:px-10 sm:pt-14">
        <Suspense fallback={<p className="font-mono text-xs text-mute">loading…</p>}>
          <WorkDetail params={props.params} />
        </Suspense>
      </main>
    </Shell>
  );
}
