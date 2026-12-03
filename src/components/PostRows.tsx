import Link from "next/link";
import { formatDate, formatShortDate } from "@/lib/format";
import type { PostMeta } from "@/lib/types";
import { Pointer } from "./Shell";

/**
 * The classic list: date / title / tags. No rules between rows — on hover a
 * small acid triangle slides in and points at the post.
 */
export function PostRows({ posts, short = false }: { posts: PostMeta[]; short?: boolean }) {
  return (
    <ul>
      {posts.map((post) => (
        <li key={post.id}>
          <Link
            href={`/writing/${post.slug}`}
            className="group relative grid grid-cols-[auto_1fr] items-baseline gap-x-6 gap-y-1 py-3 sm:grid-cols-[auto_1fr_auto] sm:py-3.5"
          >
            <Pointer className="absolute top-1/2 -left-5 -translate-x-2 -translate-y-1/2 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 sm:-left-6" />
            <span className="font-mono text-xs text-mute transition-colors group-hover:text-acid sm:text-sm">
              {short ? formatShortDate(post.date) : formatDate(post.date)}
            </span>
            <span className="col-span-2 row-start-2 text-lg text-paper transition-colors group-hover:text-acid sm:col-span-1 sm:row-start-auto sm:text-xl">
              {post.title}
            </span>
            <span className="text-right font-mono text-xs text-mute sm:text-sm">
              {post.tags.join(" · ")}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
