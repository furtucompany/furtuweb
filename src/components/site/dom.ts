// Next.js keeps the previous page in the document (hidden) so Back is instant, which means
// an id such as #contact can exist twice. These find the copy on the page being shown.
const shown = (el: Element) => (el as HTMLElement).offsetParent !== null || getComputedStyle(el).position === 'fixed';

export function visibleById(id: string): HTMLElement | null {
  const all = document.querySelectorAll<HTMLElement>(`[id="${CSS.escape(id)}"]`);
  for (const el of all) if (shown(el)) return el;
  return null;
}
