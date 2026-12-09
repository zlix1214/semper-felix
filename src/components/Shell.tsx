import Link from "next/link";
import { nav, site, type NavKey } from "@/lib/site";
import { Footer } from "./Footer";

/** Which edge of the home triangle each section is. */
const EDGE: Record<NavKey, string> = { about: "about", writing: "write", work: "work" };

/**
 * The menu. Inner pages (`back`) also get a small triangle first: it goes back
 * to the triangle on the home page, opened at the section you were in.
 */
export function Nav({ active, back = false }: { active?: NavKey; back?: boolean }) {
  return (
    <nav className="flex items-center gap-3.5 font-mono text-xs sm:gap-5 sm:text-sm" aria-label="主選單">
      {back && (
        <Link
          href={`/#${active ? EDGE[active] : "stage"}`}
          className="link group text-acid"
          aria-label="回到首頁的三角形"
          title="回到三角形"
        >
          <svg viewBox="0 0 16 14" className="h-[0.8em] w-auto overflow-visible" aria-hidden="true">
            <polygon
              points="1,1 15,1 8,13"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinejoin="round"
              className="transition-[fill] group-hover:fill-current"
            />
          </svg>
        </Link>
      )}
      {nav.map((item) => (
        <Link
          key={item.key}
          href={item.href}
          className={item.key === active ? "hit text-acid" : "link text-paper"}
          aria-current={item.key === active ? "page" : undefined}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

/** Small SEMPER FELIX logo + nav, at the top of every inner page. */
export function TopBar({ active }: { active?: NavKey }) {
  return (
    <header className="relative z-10 flex items-center justify-between gap-3 px-5 pt-5 sm:px-10 sm:pt-7">
      <Link href="/" className="link font-display text-2xl leading-none text-paper sm:text-3xl">
        {site.name}
      </Link>
      <Nav active={active} back />
    </header>
  );
}

/**
 * Page frame: top bar, content, back cover. The home page skips the top bar,
 * because its name is the hero. Pages that end with an awake monster of their
 * own turn the sleeping one in the footer off.
 */
export function Shell({
  children,
  active,
  bar = true,
  sleeper = true,
}: {
  children: React.ReactNode;
  active?: NavKey;
  bar?: boolean;
  sleeper?: boolean;
}) {
  return (
    <div className="flex min-h-dvh flex-col">
      {bar && <TopBar active={active} />}
      <div className="grow">{children}</div>
      {/* No top bar means the home page, which closes with a full-screen back cover. */}
      <Footer monster={sleeper} full={!bar} />
    </div>
  );
}

/** Big League Gothic page title, with an optional small note beside it. */
export function PageTitle({ children, note }: { children: React.ReactNode; note?: string }) {
  return (
    <div className="flex items-end gap-4 px-5 pt-10 sm:px-10 sm:pt-14">
      <h1 className="font-display text-[clamp(4.5rem,12vw,9rem)] leading-[0.85] text-paper">{children}</h1>
      {note && <p className="mb-2 font-mono text-xs text-mute sm:text-sm">{note}</p>}
    </div>
  );
}

/** Small acid triangle used as a pointer across the site ("this one"). */
export function Pointer({ dir = "right", className = "" }: { dir?: "right" | "left"; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block h-0 w-0 border-y-[6px] border-y-transparent ${
        dir === "right" ? "border-l-[10px] border-l-acid" : "border-r-[10px] border-r-acid"
      } ${className}`}
    />
  );
}

/** Small mono label like "( writing )". */
export function Label({ children }: { children: React.ReactNode }) {
  return <p className="font-mono text-xs text-acid sm:text-sm">( {children} )</p>;
}
