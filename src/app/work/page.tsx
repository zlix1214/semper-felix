import type { Metadata } from "next";
import { Monster } from "@/components/Monster";
import { PageTitle, Shell } from "@/components/Shell";
import { WorkCard } from "@/components/WorkCard";
import { getAllWorks } from "@/lib/work";

export const metadata: Metadata = { title: "Work" };

export default async function WorkPage() {
  const works = await getAllWorks();
  const next = String(works.length + 1).padStart(2, "0");
  return (
    <Shell active="work" sleeper={false}>
      <PageTitle back="work">WORK</PageTitle>
      <main className="space-y-16 px-5 pt-12 pb-32 sm:px-10">
        {works.map((w) => (
          <WorkCard key={w.slug} work={w} />
        ))}

        {/* The empty slot: the monster is waiting for the next thing. */}
        <div className="flex items-center gap-5 border-t border-dashed border-[#333] pt-8">
          <Monster className="w-16" />
          <p className="font-mono text-xs text-mute sm:text-sm">
            {next} · something is being built here.
          </p>
        </div>
      </main>
    </Shell>
  );
}
