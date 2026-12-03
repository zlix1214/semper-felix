/**
 * Find an element by id on the page being shown. Next.js keeps recently
 * visited pages in the document, hidden, so an id can exist more than once;
 * hidden copies have no boxes.
 */
export function onPage(id: string): HTMLElement | null {
  for (const el of document.querySelectorAll<HTMLElement>(`[id="${id}"]`)) {
    if (el.getClientRects().length) return el;
  }
  return null;
}
