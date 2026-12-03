"use client";

import { useEffect, useState } from "react";
import { onPage } from "@/lib/dom";
import { Monster } from "./Monster";

/**
 * The monster pops up from the bottom-right corner and peeks at the page —
 * but only while none of the watched elements (places where the monster
 * already appears) are on screen, so there's never two at once.
 */
export function PeekingMonster({ watchIds }: { watchIds: string[] }) {
  const [visible, setVisible] = useState(false);
  const key = [...watchIds, "site-footer"].join(" ");

  useEffect(() => {
    const targets = key
      .split(" ")
      .map(onPage)
      .filter((el): el is HTMLElement => el !== null);
    if (!targets.length) return;

    const onScreen = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) onScreen.add(e.target);
          else onScreen.delete(e.target);
        }
        setVisible(onScreen.size === 0);
      },
      { threshold: 0.15 },
    );
    targets.forEach((t) => observer.observe(t));
    return () => observer.disconnect();
  }, [key]);

  return (
    <div
      aria-hidden="true"
      className="peek pointer-events-none fixed right-4 bottom-0 z-10 w-16 sm:right-8 sm:w-20"
      style={{
        transform: visible ? "translateY(28%)" : "translateY(110%)",
        opacity: visible ? 1 : 0,
      }}
    >
      <Monster />
    </div>
  );
}
