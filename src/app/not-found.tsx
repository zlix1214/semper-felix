import Link from "next/link";
import { Monster } from "@/components/Monster";
import { Shell } from "@/components/Shell";

export default function NotFound() {
  return (
    <Shell sleeper={false}>
      <main className="flex min-h-[75dvh] flex-col items-center justify-center gap-8 px-5 text-center">
        <Monster className="w-32 -rotate-12" title="迷路的小怪獸" />
        <p className="font-display text-7xl text-paper">404</p>
        <p className="font-mono text-xs text-mute sm:text-sm">the monster got lost too.</p>
        <Link href="/" className="link font-mono text-xs text-paper sm:text-sm">
          ← back home
        </Link>
      </main>
    </Shell>
  );
}
