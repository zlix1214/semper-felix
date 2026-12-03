"use client";

import { useEffect, useState } from "react";
import { onPage } from "@/lib/dom";

/**
 * A thin rail on the right edge with a small acid triangle that moves down
 * as you read, pointing at how far into the article you are.
 */
export function ReadingProgress({ targetId }: { targetId: string }) {
  const [progress, setProgress] = useState(0);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const footer = onPage("site-footer");
    if (!footer || !onPage(targetId)) return;
    // 0 at the top, 1 when the footer is about to appear. Hidden when the post
    // fits on one screen, and once the footer has scrolled up into the rail.
    const update = () => {
      const footerTop = footer.getBoundingClientRect().top;
      const max = footerTop + window.scrollY - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
      setShown(max > 0 && footerTop > window.innerHeight - 112);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    // Re-measure when the page changes size (fonts, images loading in).
    const ro = new ResizeObserver(update);
    ro.observe(document.body);
    return () => {
      window.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, [targetId]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-28 right-4 bottom-28 hidden w-px bg-line transition-opacity duration-300 md:block lg:right-8"
      style={{ opacity: shown ? 1 : 0 }}
    >
      <span
        className="absolute right-0 h-0 w-0 -translate-y-1/2 border-y-[7px] border-r-[11px] border-y-transparent border-r-acid transition-[top] duration-150 ease-out"
        style={{ top: `${progress * 100}%` }}
      />
    </div>
  );
}
