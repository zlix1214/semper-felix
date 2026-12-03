"use client";

import { useMemo, useState } from "react";
import type { PostMeta } from "@/lib/types";
import { PostRows } from "./PostRows";

const count = (n: number) => `${n} ${n === 1 ? "post" : "posts"}`;

export function WritingList({ posts }: { posts: PostMeta[] }) {
  const [tag, setTag] = useState<string | null>(null);

  const tags = useMemo(() => [...new Set(posts.flatMap((p) => p.tags))].sort(), [posts]);

  const years = useMemo(() => {
    const shown = tag ? posts.filter((p) => p.tags.includes(tag)) : posts;
    const groups = new Map<string, PostMeta[]>();
    for (const p of shown) {
      const y = p.date.slice(0, 4);
      groups.set(y, [...(groups.get(y) ?? []), p]);
    }
    return [...groups.entries()];
  }, [posts, tag]);

  const chip = (value: string | null, label: string) => (
    <button
      key={label}
      type="button"
      onClick={() => setTag(value)}
      aria-pressed={tag === value}
      className={tag === value ? "hit text-acid" : "link text-mute"}
    >
      {label}
    </button>
  );

  return (
    <>
      <div className="flex flex-wrap gap-x-5 gap-y-2 font-mono text-xs sm:text-sm">
        {chip(null, "all")}
        {tags.map((t) => chip(t, t))}
      </div>

      <div className="mt-12 space-y-16 sm:mt-16 sm:space-y-24">
        {years.map(([year, list]) => (
          <section
            key={year}
            className="grid gap-4 md:grid-cols-[11rem_minmax(0,1fr)] md:gap-10"
          >
            {/* The year sticks while its posts scroll past, until the next year pushes it off. */}
            <div className="self-start md:sticky md:top-8">
              <h2 className="font-display text-6xl leading-[0.85] text-[#3a3a3a] md:text-8xl">{year}</h2>
              <p className="mt-2 font-mono text-xs text-mute">{count(list.length)}</p>
            </div>
            <div className="md:pl-6">
              <PostRows posts={list} short />
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
