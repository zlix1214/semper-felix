import Link from "next/link";
import { nav, site, type NavKey } from "@/lib/site";
import { Footer } from "./Footer";

export function Nav({ active }: { active?: NavKey }) {
  return (
    <nav className="flex gap-5 font-mono text-xs sm:text-sm" aria-label="主選單">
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
      <Nav active={active} />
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
/**
 * "← back": from a section page to the home triangle, opened at that section's
 * edge (about / write / work), the way you came in.
 */
export function BackToTriangle({ edge }: { edge: "about" | "write" | "work" }) {
  return (
    <Link href={`/#${edge}`} className="link font-mono text-xs text-mute sm:text-sm">
      ← back
    </Link>
  );
}

export function PageTitle({
  children,
  note,
  back,
}: {
  children: React.ReactNode;
  note?: string;
  /** Which triangle edge "← back" returns to. */
  back?: "about" | "write" | "work";
}) {
  return (
    <div className="px-5 pt-10 sm:px-10 sm:pt-14">
      {back && (
        <p className="mb-4">
          <BackToTriangle edge={back} />
        </p>
      )}
      <div className="flex items-end gap-4">
        <h1 className="font-display text-[clamp(4.5rem,12vw,9rem)] leading-[0.85] text-paper">{children}</h1>
        {note && <p className="mb-2 font-mono text-xs text-mute sm:text-sm">{note}</p>}
      </div>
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
