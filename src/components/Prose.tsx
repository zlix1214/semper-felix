import { Fragment } from "react";

/**
 * Chinese text that breaks where a reader would pause, worked out from the
 * punctuation, so copy can change without re-breaking it by hand:
 *
 * - every sentence (ending in 。！？) starts on a new line;
 * - inside a sentence, lines prefer to break after ，、：；
 * - a stretch too long for one line still breaks, with its lines evened out
 *   so a word is not left stranded on a line of its own.
 */
export function Prose({ text }: { text: string }) {
  const sentences = text.match(/[^。！？!?]+[。！？!?]*/g) ?? [text];
  return sentences.map((sentence, i) => (
    <span key={i} className="block [overflow-wrap:anywhere] [word-break:keep-all] [text-wrap:balance]">
      {sentence
        .trim()
        .split(/(?<=[，、：；,;:])/)
        .map((clause, j) => (
          <Fragment key={j}>
            {j > 0 && <wbr />}
            {clause}
          </Fragment>
        ))}
    </span>
  ));
}
