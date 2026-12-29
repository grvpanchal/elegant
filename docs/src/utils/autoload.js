/**
 * Loads the module behind each custom element the first time the element is on
 * the page, and defines it. A page therefore fetches the components it shows and
 * no others, and an element drawn later by another component still works.
 */
export function autoload(registry) {
  const started = new Set();

  const load = async (tag) => {
    if (started.has(tag) || !registry[tag]) return;
    started.add(tag);
    try {
      const { default: Component } = await registry[tag]();
      customElements.define(tag, Component);
    } catch (error) {
      started.delete(tag); // offline for a moment: the next one on the page tries again
      reportError(error);
    }
  };

  const scan = (root) => {
    if (root.matches?.(":not(:defined)")) load(root.localName);
    root.querySelectorAll(":not(:defined)").forEach((element) => load(element.localName));
  };

  scan(document.documentElement);
  const observer = new MutationObserver((changes) => {
    for (const { addedNodes } of changes) {
      for (const node of addedNodes) if (node.nodeType === Node.ELEMENT_NODE) scan(node);
    }
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });
}
