import { sectionId, sectionLevel } from "@/lib/toc";
import type { Block, ListItem, RichText } from "@/lib/types";

function Rich({ parts }: { parts: RichText[] }) {
  return (
    <>
      {parts.map((p, i) => {
        let node: React.ReactNode = p.text;
        if (p.code) node = <code>{node}</code>;
        if (p.bold) node = <strong>{node}</strong>;
        if (p.italic) node = <em>{node}</em>;
        if (p.strike) node = <s>{node}</s>;
        if (p.underline) node = <u>{node}</u>;
        if (p.mark) node = <span className="mark">{node}</span>;
        if (p.href) node = <a href={p.href}>{node}</a>;
        return <span key={i}>{node}</span>;
      })}
    </>
  );
}

/**
 * A Notion page's content. Its section headings (the biggest size used at the
 * top level) get ids (s-1, s-2…)
 * so a contents list can link to them; `numbered` also sets a big number
 * above each one.
 */
export function Blocks({ blocks, numbered = false }: { blocks: Block[]; numbered?: boolean }) {
  const level = sectionLevel(blocks);
  let n = 0;
  return (
    <div className={numbered ? "article numbered" : "article"}>
      {blocks.map((b, i) => (
        <BlockView key={i} block={b} id={b.type === "heading" && b.level === level ? sectionId(++n) : undefined} />
      ))}
    </div>
  );
}

/** Whatever sits inside another block. It draws itself with BlockList again, so any depth works. */
function Nest({ blocks, className = "" }: { blocks: Block[]; className?: string }) {
  if (!blocks.length) return null;
  return (
    <div className={`nest ${className}`}>
      <BlockList blocks={blocks} />
    </div>
  );
}

function Items({ items }: { items: ListItem[] }) {
  return items.map((item, i) => (
    <li key={i}>
      <Rich parts={item.text} />
      <Nest blocks={item.children} />
    </li>
  ));
}

function BlockList({ blocks }: { blocks: Block[] }) {
  return blocks.map((b, i) => <BlockView key={i} block={b} />);
}

function BlockView({ block: b, id }: { block: Block; id?: string }) {
  switch (b.type) {
    case "paragraph":
      return (
        <p>
          <Rich parts={b.text} />
        </p>
      );
    case "indent":
      return <Nest blocks={b.children} className="indent" />;
    case "heading": {
      const H = `h${b.level}` as const;
      return (
        <H id={id}>
          <Rich parts={b.text} />
        </H>
      );
    }
    case "bulleted":
      return (
        <ul>
          <Items items={b.items} />
        </ul>
      );
    case "numbered":
      return (
        <ol>
          <Items items={b.items} />
        </ol>
      );
    case "toggle": {
      const H = b.level ? (`h${b.level}` as const) : "span";
      return (
        <details className={b.level ? "toggle toggle-heading" : "toggle"}>
          <summary>
            <H>
              <Rich parts={b.text} />
            </H>
          </summary>
          <Nest blocks={b.children} />
        </details>
      );
    }
    case "quote":
      return (
        <blockquote>
          <Rich parts={b.text} />
          <Nest blocks={b.children} />
        </blockquote>
      );
    case "callout":
      return (
        <div className="callout">
          <Rich parts={b.text} />
          <Nest blocks={b.children} />
        </div>
      );
    case "table":
      return (
        // Wide tables scroll sideways on their own instead of stretching the page.
        <div className="table-scroll" tabIndex={0} role="region" aria-label="表格">
          <table>
            <tbody>
              {b.rows.map((row, r) => (
                <tr key={r}>
                  {row.map((cell, c) => {
                    const colHead = b.headerRow && r === 0;
                    const Cell = colHead || (b.headerColumn && c === 0) ? "th" : "td";
                    return (
                      <Cell key={c} scope={Cell === "th" ? (colHead ? "col" : "row") : undefined}>
                        <Rich parts={cell} />
                      </Cell>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "columns":
      return (
        <div
          className="columns-row"
          style={{ "--cols": b.widths.map((w) => `minmax(0, ${w}fr)`).join(" ") } as React.CSSProperties}
        >
          {b.columns.map((col, c) => (
            <div key={c} className="nest">
              <BlockList blocks={col} />
            </div>
          ))}
        </div>
      );
    case "code":
      return (
        <pre data-language={b.language}>
          <code>{b.code}</code>
        </pre>
      );
    case "image":
      return (
        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={b.src} alt={b.caption.map((c) => c.text).join("")} loading="lazy" />
          {b.caption.length > 0 && (
            <figcaption>
              <Rich parts={b.caption} />
            </figcaption>
          )}
        </figure>
      );
    case "divider":
      return <hr />;
  }
}
