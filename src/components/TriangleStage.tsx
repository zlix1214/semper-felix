"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { formatDate } from "@/lib/format";
import type { PostMeta, Work } from "@/lib/types";
import { Photo } from "./Photo";
import { Prose } from "./Prose";

type Key = "about" | "write" | "work";

type Props = {
  posts: PostMeta[];
  works: Work[];
  about: { short: string; photo: string | null; facts: string[] };
};

/*
 * The three doors. An inverted triangle, one word on each edge, the monster
 * in the middle. Picking an edge turns that edge to the back and slides the
 * triangle away so its tip points at the content — the triangle always
 * points to what you're looking at.
 *
 *   WORK   → triangle left, tip right, works rise from below
 *   WRITE  → triangle right, tip left, posts type themselves in
 *   ABOUT  → triangle up, tip down, the photo develops
 *   mobile → always up, tip down, content below
 */

const KEYS: Key[] = ["about", "write", "work"];
const LABEL: Record<Key, string> = { about: "ABOUT", write: "WRITE", work: "WORK" };
const LOOK: Record<Key, [number, number]> = { about: [0, -4], write: [-4, 3], work: [4, 3] };
const LEAN: Record<Key, number> = { about: 0, write: -5, work: 5 };
// Rotation that turns each edge to face up (used for "triangle goes to the top").
const TO_TOP: Record<Key, number> = { about: 0, write: 120, work: -120 };

const EASE = "cubic-bezier(.7,0,.2,1)";

// Choreography (seconds): the triangle moves first, the title lands once it
// has arrived, then the content follows.
const MOVE = 1;
const TITLE_AT = MOVE * 0.9;
const CONTENT_AT = MOVE + 0.2;

export function TriangleStage({ posts, works, about }: Props) {
  const stageRef = useRef<HTMLElement>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  // Deep link (#work …). Safe to read here: nothing renders until the stage is measured.
  const [active, setActive] = useState<Key | null>(() => {
    if (typeof window === "undefined") return null;
    const k = window.location.hash.slice(1) as Key;
    return KEYS.includes(k) ? k : null;
  });
  const [entered, setEntered] = useState(false);
  const [hover, setHover] = useState<Key | null>(null);

  // Measure the stage so the triangle is laid out in real pixels.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) =>
      setSize({ w: e.contentRect.width, h: e.contentRect.height }),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const go = useCallback((k: Key | null) => {
    setEntered(false);
    setHover(null);
    setActive(k);
    history.replaceState(null, "", k ? `#${k}` : location.pathname);
  }, []);

  // /#work (a shared link, or coming back) should land on the triangle, not on the cover.
  useEffect(() => {
    if (KEYS.includes(window.location.hash.slice(1) as Key)) stageRef.current?.scrollIntoView();
  }, []);

  // Escape closes.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && go(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  // Let the triangle start moving, then bring the content in.
  useEffect(() => {
    if (!active) return;
    const t = setTimeout(() => {
      // Make the browser register the hidden state first. If it was too busy to
      // draw a frame in between, it would skip the entrance and show everything at once.
      void stageRef.current?.offsetHeight;
      setEntered(true);
    }, 40);
    return () => clearTimeout(t);
  }, [active]);

  return (
    <section id="stage" ref={stageRef} className="relative h-dvh overflow-hidden">
      {size && (
        <Stage
          {...size}
          active={active}
          entered={entered}
          hover={hover}
          setHover={setHover}
          go={go}
          posts={posts}
          works={works}
          about={about}
        />
      )}
    </section>
  );
}

function Stage({
  w,
  h,
  active,
  entered,
  hover,
  setHover,
  go,
  posts,
  works,
  about,
}: Props & {
  w: number;
  h: number;
  active: Key | null;
  entered: boolean;
  hover: Key | null;
  setHover: (k: Key | null) => void;
  go: (k: Key | null) => void;
}) {
  const mobile = w < 640;

  // Equilateral triangle, centroid at the origin, pointing down.
  const s = mobile ? w * 0.86 : Math.min(w * 0.55, h * 0.82);
  const H = s * 0.866;
  const pts = `${-s / 2},${-H / 3} ${s / 2},${-H / 3} 0,${(2 * H) / 3}`;
  const font = s * 0.15;

  // Where the triangle sits for each state.
  let x = w / 2;
  let y = h / 2 - H * 0.09;
  let r = 0;
  let sc = 1;
  let face = 1; // the monster faces left by default; -1 turns it right
  let tipY = 0;
  const top = active && (mobile || active === "about");
  if (active && top) {
    sc = mobile ? 0.5 : 0.45;
    r = TO_TOP[active];
    // Leave room above the flat edge for the half of the word that sticks out.
    const edgeY = (font * sc) / 2 + 20;
    y = edgeY + (H * sc) / 3;
    tipY = y + (2 * H * sc) / 3;
  } else if (active === "work") {
    sc = 0.95;
    r = 150;
    x = w * 0.1;
    y = h / 2;
    face = -1;
  } else if (active === "write") {
    sc = 0.95;
    r = -150;
    x = w * 0.9;
    y = h / 2;
  }

  // Edge midpoints for the three words.
  const edge: Record<Key, { x: number; y: number; rot: number }> = {
    about: { x: 0, y: -H / 3, rot: 0 },
    write: { x: -s / 4, y: H / 6, rot: 60 },
    work: { x: s / 4, y: H / 6, rot: -60 },
  };

  const m = (s * 0.22) / 112; // monster scale (its art is ~112 units wide)
  const look = !active && hover ? LOOK[hover] : [0, 0];
  const lean = !active && hover ? LEAN[hover] : 0;

  // Once the triangle turns, a word may end up upside down: flip it so it always reads upright.
  const flip = (k: Key) => {
    const a = ((((edge[k].rot + r + lean) % 360) + 540) % 360) - 180;
    return Math.abs(a) > 90 ? 180 : 0;
  };

  const word = (k: Key, fill: string, interactive: boolean) => (
    <text
      key={k}
      textAnchor="middle"
      dominantBaseline="central"
      fill={fill}
      className="font-display"
      style={{
        fontSize: font,
        letterSpacing: "0.02em",
        transform: `translate(${edge[k].x}px, ${edge[k].y}px) rotate(${edge[k].rot + flip(k)}deg)`,
        transition: `transform .6s ${EASE} .5s`,
      }}
      pointerEvents={interactive ? undefined : "none"}
    >
      {LABEL[k]}
    </text>
  );

  // Content area, opposite the triangle.
  const pad = "clamp(1.25rem,7vw,6rem)";
  const panelStyle: React.CSSProperties = top
    ? { left: pad, right: pad, top: tipY + 24, bottom: 24 }
    : active === "work"
      ? { left: "50%", right: pad, top: 0, bottom: 0 }
      : { left: pad, right: "50%", top: 0, bottom: 0 };

  return (
    <>
      <svg width={w} height={h} className="absolute inset-0">
        <defs>
          <clipPath id="tri-clip">
            <polygon points={pts} />
          </clipPath>
          {/* Risograph-style speckle */}
          <filter id="riso" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" />
            <feColorMatrix
              type="matrix"
              values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 1.25"
            />
          </filter>
        </defs>

        <g
          style={{
            transform: `translate(${x}px, ${y}px) rotate(${r}deg) scale(${sc})`,
            transition: `transform ${MOVE}s ${EASE}`,
          }}
        >
          <g style={{ transform: `rotate(${lean}deg)`, transition: "transform .5s cubic-bezier(.3,1.4,.5,1)" }}>
            <polygon points={pts} fill="var(--color-acid)" />
            <rect
              x={-s / 2}
              y={-H / 3}
              width={s}
              height={H}
              filter="url(#riso)"
              clipPath="url(#tri-clip)"
              opacity={0.16}
              pointerEvents="none"
            />

            {/* Words: white everywhere, knocked out to ink where they cross the green. */}
            {KEYS.map((k) => (
              <g
                key={k}
                role="button"
                tabIndex={active === k ? -1 : 0}
                aria-label={LABEL[k]}
                className="cursor-pointer outline-none"
                onClick={() => go(k)}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && go(k)}
                onMouseEnter={() => setHover(k)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(k)}
                onBlur={() => setHover(null)}
              >
                {word(k, "var(--color-paper)", true)}
              </g>
            ))}
            <g clipPath="url(#tri-clip)" pointerEvents="none">
              {KEYS.map((k) => word(k, "var(--color-ink)", false))}
            </g>

            {/* The monster stays upright and turns toward the content. */}
            <g
              role="button"
              tabIndex={active ? 0 : -1}
              aria-label="回到三角形"
              className="cursor-pointer outline-none"
              onClick={() => go(null)}
              onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && go(null)}
              style={{
                transform: `rotate(${-r - lean}deg) scale(${face}, 1)`,
                transition: `transform ${MOVE}s ${EASE}`,
              }}
            >
              <g transform={`translate(${-92 * m} ${-79 * m}) scale(${m})`}>
                <path d="M60 50 C56 34 64 20 80 14 C73 26 72 38 78 50Z" fill="var(--color-ink)" />
                <g className="monster-tail">
                  <path
                    d="M96 94 C126 102 136 134 114 140 C96 144 94 122 110 122"
                    stroke="var(--color-ink)"
                    strokeWidth="11"
                    fill="none"
                    strokeLinecap="round"
                  />
                </g>
                <circle cx="70" cy="78" r="30" fill="var(--color-ink)" />
                <rect x="54" y="102" width="7" height="22" rx="3" fill="var(--color-ink)" />
                <rect x="76" y="102" width="7" height="22" rx="3" fill="var(--color-ink)" />
                <g className="monster-eye">
                  <circle cx="62" cy="74" r="9" fill="var(--color-acid)" />
                  <circle
                    cx="62"
                    cy="74"
                    r="4"
                    fill="var(--color-ink)"
                    style={{
                      transform: `translate(${look[0]}px, ${look[1]}px)`,
                      transition: "transform .35s ease",
                    }}
                  />
                </g>
              </g>
            </g>
          </g>
        </g>
      </svg>

      {!active && (
        <p className="pointer-events-none absolute bottom-8 left-1/2 -translate-x-1/2 font-mono text-xs text-mute">
          ( pick a door )
        </p>
      )}

      {active && (
        // Keyed by section: switching straight from one to another remounts the
        // panel, so the title and content replay their entrance from hidden.
        <div
          key={active}
          className={`absolute flex flex-col gap-6 overflow-hidden ${top ? "justify-start" : "justify-center"}`}
          style={panelStyle}
        >
          <div
            className="flex items-end justify-between gap-4"
            style={{
              opacity: entered ? 1 : 0,
              transform: entered ? "none" : "translateY(24px)",
              transition: `opacity .5s ease ${TITLE_AT}s, transform .7s cubic-bezier(.2,.8,.2,1) ${TITLE_AT}s`,
            }}
          >
            <h2 className="font-display text-6xl leading-[0.85] text-paper sm:text-8xl">
              {LABEL[active]}
            </h2>
            <button
              type="button"
              onClick={() => go(null)}
              className="link font-mono text-xs text-mute sm:text-sm"
            >
              ← back
            </button>
          </div>
          {active === "work" && <WorkPanel works={works} entered={entered} />}
          {active === "write" && <WritePanel posts={posts} entered={entered} />}
          {active === "about" && (
            <AboutPanel
              about={about}
              entered={entered}
              // On short laptop screens the photo shrinks to fit under the title.
              photoWidth={mobile ? null : Math.max(120, Math.min(224, (h - tipY - 160) * 0.75))}
            />
          )}
        </div>
      )}
    </>
  );
}

/* ---------- Panels ---------- */

const delay = (i: number) => `${CONTENT_AT + i * 0.12}s`;

/** Works rise up from below, one after another. */
function WorkPanel({ works, entered }: { works: Work[]; entered: boolean }) {
  return (
    <div className="flex flex-col gap-6">
      {works.slice(0, 4).map((w, i) => (
        <Link
          key={w.slug}
          href={`/work/${w.slug}`}
          className="group block"
          style={{
            opacity: entered ? 1 : 0,
            transform: entered ? "none" : "translateY(60px)",
            transition: `opacity .5s ease ${delay(i)}, transform .7s cubic-bezier(.2,.8,.2,1) ${delay(i)}`,
          }}
        >
          <p className="font-mono text-xs text-mute">
            {w.no} · {w.year}
          </p>
          <p className="mt-1 font-display text-5xl leading-[0.85] text-acid transition-colors group-hover:text-paper sm:text-6xl">
            {w.title}
          </p>
          <p className="mt-2 text-sm text-soft sm:text-base">{w.summary}</p>
        </Link>
      ))}
      <Reveal entered={entered} i={Math.min(works.length, 4)}>
        <Link href="/work" className="link font-mono text-xs text-paper sm:text-sm">
          all work →
        </Link>
      </Reveal>
    </div>
  );
}

/** Posts type themselves in, line by line. */
function WritePanel({ posts, entered }: { posts: PostMeta[]; entered: boolean }) {
  return (
    <div className="flex flex-col">
      {posts.map((p, i) => (
        <Link
          key={p.id}
          href={`/writing/${p.slug}`}
          className="group flex items-baseline gap-4 py-2"
          style={{
            clipPath: entered ? "inset(0 0 0 0)" : "inset(0 100% 0 0)",
            transition: `clip-path .7s steps(22) ${CONTENT_AT + i * 0.28}s`,
          }}
        >
          <span className="shrink-0 font-mono text-xs text-mute">{formatDate(p.date)}</span>
          <span className="truncate text-lg text-paper transition-colors group-hover:text-acid sm:text-xl">
            {p.title}
          </span>
        </Link>
      ))}
      <div
        className="mt-4"
        style={{ opacity: entered ? 1 : 0, transition: `opacity .5s ease ${CONTENT_AT + posts.length * 0.28}s` }}
      >
        <Link href="/writing" className="link font-mono text-xs text-paper sm:text-sm">
          all posts →
        </Link>
      </div>
    </div>
  );
}

/**
 * A name card, readable in five seconds. The photo develops like a print in
 * the tray; the words fade up after it. The full story lives on /about.
 */
function AboutPanel({
  about,
  entered,
  photoWidth,
}: {
  about: Props["about"];
  entered: boolean;
  /** Side-by-side layout with a photo this wide, or null for the stacked phone layout. */
  photoWidth: number | null;
}) {
  return (
    <div className={photoWidth ? "flex gap-10" : "flex flex-col gap-6"}>
      <div
        className="shrink-0"
        style={{
          width: photoWidth ?? 144,
          filter: entered ? "none" : "brightness(4) contrast(.5) blur(6px)",
          opacity: entered ? 1 : 0,
          transition: `filter 2s ease ${CONTENT_AT}s, opacity 1.2s ease ${CONTENT_AT}s`,
        }}
      >
        <Photo src={about.photo} alt="Felix" className="aspect-[3/4] w-full" />
      </div>
      <div className="flex flex-col gap-6">
        <Reveal entered={entered} i={2}>
          <p className="text-xl leading-relaxed text-paper sm:text-2xl sm:leading-relaxed">
            <Prose text={about.short} />
          </p>
        </Reveal>
        <Reveal entered={entered} i={3}>
          <p className="font-mono text-xs text-acid sm:text-sm">{about.facts.join("  ·  ")}</p>
        </Reveal>
        <Reveal entered={entered} i={4}>
          <Link href="/about" className="link font-mono text-xs text-paper sm:text-sm">
            more about me →
          </Link>
        </Reveal>
      </div>
    </div>
  );
}

function Reveal({ entered, i, children }: { entered: boolean; i: number; children: React.ReactNode }) {
  return (
    <div
      style={{
        opacity: entered ? 1 : 0,
        transform: entered ? "none" : "translateY(20px)",
        transition: `opacity .5s ease ${delay(i)}, transform .6s cubic-bezier(.2,.8,.2,1) ${delay(i)}`,
      }}
    >
      {children}
    </div>
  );
}
