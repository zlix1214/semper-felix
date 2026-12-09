import type { Section } from "@/lib/toc";

/** Only long pieces get a contents list. */
export const TOC_MIN = 3;

/** A numbered contents list; each line jumps to its section. */
export function Toc({ sections, className = "" }: { sections: Section[]; className?: string }) {
  if (sections.length < TOC_MIN) return null;
  return (
    <nav aria-label="目錄" className={`font-mono text-xs ${className}`}>
      <p className="text-mute">contents</p>
      <ol className="mt-3 space-y-2">
        {sections.map((s, i) => (
          <li key={s.id}>
            <a href={`#${s.id}`} className="link group flex gap-3 text-paper">
              <span className="text-acid tabular-nums">{String(i + 1).padStart(2, "0")}</span>
              <span className="group-hover:underline">{s.text}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
