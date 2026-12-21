/**
 * Svelte action that teleports an element to `document.body` (or a custom target),
 * ensuring `position: fixed` overlays (drawers, modals, dialogs) escape any
 * ancestor `@container`, `transform`, or `will-change` containing block.
 */
export function portal(node: HTMLElement, target: HTMLElement | string = 'body') {
  if (typeof document === 'undefined') return;
  const host = typeof target === 'string' ? document.querySelector(target) : target;
  if (host && node.parentNode !== host) {
    host.appendChild(node);
  }
  return {
    destroy() {
      if (node.parentNode) {
        node.parentNode.removeChild(node);
      }
    }
  };
}
