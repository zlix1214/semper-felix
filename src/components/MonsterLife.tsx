"use client";

import { useEffect } from "react";

/** Taipei hours (1:00 to 5:59) when every monster on the site is asleep. */
const SLEEP_FROM = 1;
const SLEEP_UNTIL = 6;
/** How far a pupil can move from the middle of its eye, in drawing units. */
const REACH = 3.6;

function taipeiHour() {
  return Number(
    new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Taipei", hour: "numeric", hourCycle: "h23" }).format(
      new Date(),
    ),
  );
}

/**
 * Brings every monster on the page to life:
 *
 * - its eye follows the pointer (or the last touch), wherever the monster is,
 *   however it's turned or flipped;
 * - between 1 and 6 in the morning, Taipei time, it sleeps. Add ?sleep to any
 *   address to see that at any hour.
 */
export function MonsterLife() {
  useEffect(() => {
    const root = document.documentElement;

    const checkSleep = () => {
      const forced = new URLSearchParams(location.search).has("sleep");
      const hour = taipeiHour();
      root.toggleAttribute("data-sleep", forced || (hour >= SLEEP_FROM && hour < SLEEP_UNTIL));
    };
    checkSleep();
    const clock = setInterval(checkSleep, 60_000);

    let frame = 0;
    let pointer: { x: number; y: number } | null = null;
    const look = () => {
      frame = 0;
      if (!pointer || root.hasAttribute("data-sleep")) return;
      for (const pupil of document.querySelectorAll<SVGCircleElement>(".monster-pupil")) {
        const socket = pupil.previousElementSibling as SVGCircleElement | null;
        const m = socket?.getScreenCTM();
        if (!socket || !m || !socket.getClientRects().length) continue;
        // Where the eye is on screen, and which way the pointer is from it…
        const eye = new DOMPoint(62, 74).matrixTransform(m);
        // …turned back into the monster's own drawing, so rotation and mirroring are undone.
        const inv = m.inverse();
        const dx = inv.a * (pointer.x - eye.x) + inv.c * (pointer.y - eye.y);
        const dy = inv.b * (pointer.x - eye.x) + inv.d * (pointer.y - eye.y);
        const len = Math.hypot(dx, dy) || 1;
        const k = Math.min(REACH, len / 12) / len;
        pupil.style.transform = `translate(${dx * k}px, ${dy * k}px)`;
      }
    };
    const onPointer = (e: PointerEvent) => {
      pointer = { x: e.clientX, y: e.clientY };
      if (!frame) frame = requestAnimationFrame(look);
    };
    const onScroll = () => {
      if (pointer && !frame) frame = requestAnimationFrame(look);
    };

    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("pointerdown", onPointer, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      clearInterval(clock);
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return null;
}
