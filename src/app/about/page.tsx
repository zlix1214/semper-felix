import type { Metadata } from "next";
import Link from "next/link";
import { NameTitle, QuoteSpread } from "@/components/AboutSpreads";
import { Prose } from "@/components/Prose";
import { Photo } from "@/components/Photo";
import { Label, Shell } from "@/components/Shell";
import { getAllPosts } from "@/lib/posts";
import { site } from "@/lib/site";
import { getAllWorks } from "@/lib/work";

export const metadata: Metadata = { title: "About" };

const a = site.about;

export default async function AboutPage() {
  const [posts, works] = await Promise.all([getAllPosts(), getAllWorks()]);
  // Counted from Notion, so this part of the page keeps itself up to date.
  const soFar = [
    { n: posts.length, label: "notes", href: "/writing" },
    { n: new Set(posts.flatMap((p) => p.tags)).size, label: "topics", href: "/writing" },
    { n: works.length, label: "works", href: "/work" },
  ];

  return (
    <Shell active="about">
      {/* Quiet, one loud green page, quiet again, then the white back cover. */}
      <NameTitle />

      <main className="pt-10 sm:pt-14">
        <section className="grid gap-10 px-5 pb-28 sm:px-10 sm:pb-40 md:grid-cols-[18rem_minmax(0,1fr)] md:gap-16">
          <Photo src={a.photo} alt={a.name} className="aspect-[3/4] w-56 md:w-full" />
          <div className="max-w-2xl">
            <p className="text-4xl font-bold text-paper">{a.name}</p>
            <p className="mt-4 font-mono text-xs text-acid sm:text-sm">{a.facts.join("  ·  ")}</p>
            <div className="mt-10 space-y-6 text-lg leading-loose text-soft sm:text-xl sm:leading-loose">
              {a.intro.map((p) => (
                <p key={p}>
                  <Prose text={p} />
                </p>
              ))}
            </div>
            <p className="mt-10 font-mono text-xs leading-relaxed text-mute sm:text-sm">{a.tools.join(" · ")}</p>
          </div>
        </section>

        <QuoteSpread />

        <div className="space-y-32 px-5 pt-24 pb-32 sm:space-y-40 sm:px-10 sm:pt-32">
          {/* Timeline — the year is only printed when it changes. */}
          <section>
            <Label>timeline</Label>
            <ol className="mt-8">
              {a.timeline.map((t, i) => {
                const newYear = i === 0 || a.timeline[i - 1].year !== t.year;
                return (
                  <li
                    key={`${t.year}-${t.title}`}
                    className={`grid items-baseline gap-4 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-10 ${
                      i === 0 ? "" : newYear ? "mt-16" : "mt-10"
                    }`}
                  >
                    <span className="font-display text-6xl leading-[0.85] text-paper empty:hidden sm:text-8xl sm:empty:block">
                      {newYear ? t.year : ""}
                    </span>
                    <span>
                      <span className="block font-display text-4xl leading-none text-paper uppercase sm:text-6xl">
                        {t.english}
                      </span>
                      <span className="mt-3 block text-lg text-paper sm:text-xl">{t.title}</span>
                      {t.detail && (
                        <span className="mt-1 block font-mono text-xs text-mute sm:text-sm">{t.detail}</span>
                      )}
                      {t.body && (
                        <span className="mt-4 block max-w-xl text-base leading-loose text-soft">
                          <Prose text={t.body} />
                        </span>
                      )}
                    </span>
                  </li>
                );
              })}
            </ol>
          </section>

          {/* So far */}
          <section>
            <Label>so far</Label>
            <div className="mt-6 grid grid-cols-3 gap-5 sm:gap-10">
              {soFar.map((x) => (
                <Link key={x.label} href={x.href} className="group">
                  <span className="block font-display text-[clamp(6rem,20vw,18rem)] leading-[0.85] text-paper transition-colors group-hover:text-acid">
                    {x.n}
                  </span>
                  <span className="mt-3 block font-mono text-xs text-mute sm:text-sm">{x.label}</span>
                </Link>
              ))}
            </div>
          </section>

          {/* The ending: what the tagline means, right before the back cover repeats it. */}
          <section>
            <p className="text-[clamp(2.25rem,7vw,7.5rem)] leading-tight font-bold whitespace-nowrap text-acid">
              {site.tagline}
            </p>
            <div className="mt-10 max-w-2xl space-y-6 text-lg leading-loose text-soft sm:mt-14 sm:text-xl sm:leading-loose">
              {a.closing.paragraphs.map((text) => (
                <p key={text}>
                  <Prose text={text} />
                </p>
              ))}
            </div>
            <p className="mt-16 max-w-2xl text-sm leading-relaxed text-mute">
              <Prose text={a.closing.name} />
            </p>
          </section>
        </div>
      </main>
    </Shell>
  );
}
