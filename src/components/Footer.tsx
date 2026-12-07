import Link from "next/link";
import { nav, site } from "@/lib/site";
import { Monster } from "./Monster";

/**
 * The back cover. The home page opens on black with the name lying along the
 * bottom; every page closes the same way, turned paper white — the only light
 * surface on the site. The black page ends in a wide triangle pointing at it.
 */
export function Footer({
  monster = true,
  full = false,
}: {
  monster?: boolean;
  /** Fill the whole screen, mirroring the front cover (home page). */
  full?: boolean;
}) {
  const link =
    "relative z-10 inline-block py-1 decoration-acid decoration-[3px] underline-offset-4 hover:underline focus-visible:outline-ink";

  return (
    <footer
      id="site-footer"
      className={`@container relative -mt-px flex flex-col overflow-hidden bg-paper text-ink ${full ? "min-h-dvh" : ""}`}
    >
      {/* Starts with a 2px straight edge, and the footer itself tucks 1px under
          the page above (see style), so no light seam shows between them. */}
      <div
        aria-hidden="true"
        className="shrink-0 bg-ink"
        style={{ height: "8cqw", clipPath: "polygon(0 0, 100% 0, 100% 2px, 50% 100%, 0 2px)" }}
      />

      <div className="flex flex-wrap gap-x-16 gap-y-10 px-5 pt-8 sm:px-10 sm:pt-4 lg:gap-x-40">
        <div className="w-full sm:w-auto">
          <p className="text-xl font-bold sm:text-2xl">{site.tagline}</p>
          <p className="mt-3 font-mono text-xs text-[#5c5c5c]">{site.copyright}</p>
        </div>
        <nav aria-label="頁尾選單">
          <ul className="font-mono text-sm">
            {nav.map((n) => (
              <li key={n.key}>
                <Link href={n.href} className={link}>
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <ul className="font-mono text-sm" aria-label="聯絡方式">
          {site.socials
            .filter((s) => s.href)
            .map((s) => (
              <li key={s.label}>
                <a href={s.href} className={link} target="_blank" rel="noreferrer">
                  {s.label}
                </a>
              </li>
            ))}
        </ul>
      </div>

      {/* Decoration only: its invisible line box reaches over the links, so it ignores the mouse.
          "SEMPER FELIX" is 3.82em wide in League Gothic. The bottom edge trims it, like a misprint. */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative mx-5 mt-auto mb-[-0.07em] pt-12 font-display text-[calc((100cqw-2.5rem)/3.84)] leading-[0.8] whitespace-nowrap select-none sm:mx-10 sm:pt-16 sm:text-[calc((100cqw-5rem)/3.84)]"
      >
        <span className="relative block">
          {site.name}
          {monster && (
            <span className="perch">
              <Monster tone="ink" asleep />
            </span>
          )}
        </span>
      </div>
    </footer>
  );
}
