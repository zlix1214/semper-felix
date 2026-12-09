import { site } from "@/lib/site";
import { BackToTriangle } from "./Shell";

const a = site.about;

/**
 * The about page opens with the name alone, as wide as the page. It stops short
 * of a full screen, so the photo and the introduction show from the start.
 */
export function NameTitle() {
  return (
    <div className="@container px-5 pt-10 sm:px-10 sm:pt-14">
      <p className="mb-4">
        <BackToTriangle edge="about" />
      </p>
      {/* "FELIX ZHENG" in League Gothic is 3.42em wide. One line, or two on phones.
          (cqw here is the width inside the side margins.) */}
      <h1 className="pointer-events-none font-display text-[min(calc(100cqw/3.46),62dvh)] leading-[0.82] whitespace-nowrap text-paper portrait:text-[calc(100cqw/1.8)]">
        {a.englishName.split(" ").map((word) => (
          <span key={word} className="inline portrait:block">
            {word}{" "}
          </span>
        ))}
      </h1>
    </div>
  );
}

/** Photocopied-looking speckle over the green, same idea as the home triangle. */
const GRAIN =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -2.2 1.25'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";

function Lines({ lines, className, em }: { lines: string[]; className: string; em: number }) {
  return (
    <p
      className={`font-display leading-[0.9] whitespace-nowrap ${className}`}
      style={{
        // As big as the screen allows, by width or by height, whichever runs out first.
        // `em` is how wide the longest line is at that font size.
        fontSize: `min(calc((100cqw - var(--gutter)) / ${em}), calc((100dvh - 9cqw - 11rem) / ${lines.length * 0.9}))`,
      }}
    >
      {lines.map((l) => (
        <span key={l} className="block">
          {l}{" "}
        </span>
      ))}
    </p>
  );
}

/**
 * The loud page: one sentence on a full screen of green. Its bottom edge comes
 * to a point, like the home triangle, aimed at what follows.
 */
export function QuoteSpread() {
  return (
    <section
      className="@container relative overflow-hidden bg-acid text-ink"
      style={{ clipPath: "polygon(0 0, 100% 0, 100% calc(100% - 9vw), 50% 100%, 0 calc(100% - 9vw))" }}
    >
      <div aria-hidden="true" className="absolute inset-0 opacity-15" style={{ backgroundImage: GRAIN }} />
      <blockquote className="relative flex min-h-dvh flex-col justify-center gap-8 px-5 pt-10 pb-[calc(9vw+2rem)] sm:px-10 sm:pt-12">
        <Lines lines={a.quote.wide} em={3.3} className="portrait:hidden" />
        <Lines lines={a.quote.narrow} em={1.95} className="landscape:hidden" />
      </blockquote>
    </section>
  );
}
