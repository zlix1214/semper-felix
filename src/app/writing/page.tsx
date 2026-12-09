import type { Metadata } from "next";
import { PeekingMonster } from "@/components/PeekingMonster";
import { PageTitle, Shell } from "@/components/Shell";
import { WritingList } from "@/components/WritingList";
import { getAllPosts } from "@/lib/posts";

export const metadata: Metadata = { title: "Write" };

export default async function WritingPage() {
  const posts = await getAllPosts();
  return (
    <Shell active="writing">
      <div id="top">
        <PageTitle back="write" note={`${posts.length} ${posts.length === 1 ? "post" : "posts"}`}>WRITE</PageTitle>
      </div>
      <main className="px-5 pt-10 pb-32 sm:px-10">
        <WritingList posts={posts} />
      </main>
      <PeekingMonster watchIds={["top"]} />
    </Shell>
  );
}
