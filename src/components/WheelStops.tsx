"use client";

import { useEffect, useLayoutEffect } from "react";
import { onPage } from "@/lib/dom";

/**
 * Makes the home page stop at full screens; one nudge of the wheel moves one.
 *
 * CSS scroll snapping (.home-stops in globals.css) handles touch and keyboard, but with a mouse
 * wheel it springs back unless you scroll past half a screen. This takes over
 * the wheel only, and waits for a spin (or a trackpad's glide) to die down
 * before accepting the next one, so a single gesture never skips a screen.
 */
export function WheelStops({ ids }: { ids: string[] }) {
  const key = ids.join(" ");

  // Switched on only while the home page is showing. Next.js keeps it in the
  // document, hidden, after you leave, so CSS alone can't tell. A layout effect
  // runs before the next page decides where to scroll.
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.add("home-stops");
    return () => root.classList.remove("home-stops");
  }, []);

  useEffect(() => {
    let busyUntil = 0;
    let lastWheel = 0;

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return; // zooming, sideways
      const stops = key
        .split(" ")
        .map(onPage)
        .filter((el): el is HTMLElement => el !== null);
      // If a screen doesn't fit (very short windows), leave scrolling to the browser.
      if (!stops.length || stops.some((s) => s.offsetHeight > window.innerHeight + 2)) return;

      e.preventDefault();
      const now = performance.now();
      const sameGesture = now - lastWheel < 120;
      lastWheel = now;
      if (now < busyUntil || sameGesture) return;

      const tops = stops.map((s) => Math.abs(s.getBoundingClientRect().top));
      const next = tops.indexOf(Math.min(...tops)) + Math.sign(e.deltaY);
      if (next < 0 || next >= stops.length) return;

      busyUntil = now + 600;
      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      stops[next].scrollIntoView({ behavior: calm ? "auto" : "smooth" });
    };

    // Not passive: it has to be able to cancel the browser's own scrolling.
    window.addEventListener("wheel", onWheel, { passive: false });
    return () => window.removeEventListener("wheel", onWheel);
  }, [key]);

  return null;
}
