import Link from "next/link";
import { Intro } from "@/components/Intro";
import { Monster } from "@/components/Monster";
import { PeekingMonster } from "@/components/PeekingMonster";
import { Nav, Shell } from "@/components/Shell";
import { TriangleStage } from "@/components/TriangleStage";
import { WheelStops } from "@/components/WheelStops";
import { getAllPosts } from "@/lib/posts";
import { site } from "@/lib/site";
import { getAllWorks } from "@/lib/work";

export default async function Home() {
  const [posts, works] = await Promise.all([getAllPosts(), getAllWorks()]);
  const latest = posts.slice(0, 5);

  return (
    <Shell bar={false}>
      <Intro />
      {/* First screen: empty sky on top, the name lying along the bottom
          as the ground, the monster sitting on the X. */}
      <section id="hero" className="relative flex h-dvh flex-col px-5 pt-6 sm:px-10 sm:pt-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-4">
            <p className="max-w-[18rem] font-mono text-xs leading-relaxed text-paper sm:text-sm">
              {site.intro}
            </p>
            {latest[0] && (
              <p className="max-w-[18rem] font-mono text-xs leading-relaxed text-acid sm:text-sm">
                ( latest ){" "}
                <Link href={`/writing/${latest[0].slug}`} className="hit hover:underline">
                  {latest[0].title}
                </Link>
              </p>
            )}
          </div>
          <Nav />
        </div>

        {/* Wide screens: it hangs beside the monster, not above it. The monster is
            half an em wide and the name's em is the page width / 3.84. */}
        <p className="tategaki absolute top-36 right-5 text-sm text-acid sm:top-24 sm:right-[calc(2.5rem+(100vw-5rem)*0.155)] sm:text-lg">
          {site.tagline}
        </p>

        <h1 className="hero-name mt-auto pb-[0.05em]" aria-label={site.name}>
          <span className="block sm:inline">SEMPER</span>
          <span className="hidden sm:inline"> </span>
          {/* On mobile the lines step diagonally, with room for the monster in between. */}
          <span className="relative mt-[0.62em] block text-right sm:mt-0 sm:inline-block">
            FELIX
            <span className="perch" aria-hidden="true">
              <Monster />
            </span>
          </span>
        </h1>
      </section>

      {/* Second screen: three doors — about, write, work. */}
      <TriangleStage
        posts={latest}
        works={works}
        about={{ short: site.about.short, photo: site.about.photo, facts: site.about.facts }}
      />

      <PeekingMonster watchIds={["hero", "stage"]} />
      <WheelStops ids={["hero", "stage", "site-footer"]} />
    </Shell>
  );
}
