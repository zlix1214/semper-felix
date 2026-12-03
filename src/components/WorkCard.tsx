import Link from "next/link";
import type { Work } from "@/lib/types";

export function WorkCard({ work }: { work: Work }) {
  return (
    <Link
      href={`/work/${work.slug}`}
      className={`group grid gap-6 sm:gap-10 ${work.cover ? "sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]" : ""}`}
    >
      {work.cover && (
        // Shown whole, whatever its shape: wide pictures fill the column, tall ones are capped.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={work.cover} alt="" className="h-auto max-h-[70dvh] w-full self-center object-contain" />
      )}
      <div className="flex flex-col justify-center">
        <p className="font-mono text-xs text-mute sm:text-sm">
          {work.no} · {work.year}
        </p>
        <h3 className="mt-2 font-display text-6xl leading-[0.85] text-paper transition-colors group-hover:text-acid sm:text-7xl">
          {work.title}
        </h3>
        <p className="mt-4 text-base leading-relaxed sm:text-lg">{work.summary}</p>
        <p className="mt-4 font-mono text-xs text-paper sm:text-sm">read the story →</p>
      </div>
    </Link>
  );
}
