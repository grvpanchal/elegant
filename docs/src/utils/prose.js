/**
 * The parts of a Markdown page that Markdown cannot write. An author types a
 * code block or a labelled group of them; this puts the component around it.
 */
export function enhanceProse(root) {
  root.querySelectorAll("div.code-tabs").forEach((block) => {
    const tabs = document.createElement("app-code-tabs");
    tabs.className = block.className;
    tabs.append(...block.childNodes);
    block.replaceWith(tabs);
  });

  root.querySelectorAll(".highlight > .highlight").forEach((block) => {
    const code = block.querySelector("code") ?? block.querySelector("pre");
    const copy = document.createElement("app-copy-button");
    copy.value = code.textContent;
    const button = Object.assign(document.createElement("button"), {
      type: "button",
      className: "copy-btn",
      textContent: "Copy",
    });
    copy.append(button);
    block.append(copy);
  });

  // A long path in the text breaks after a slash, and a very long file name
  // before its first dot, never in the middle of a word.
  root.querySelectorAll("p code, li code, td code").forEach((code) => {
    if (code.children.length || code.textContent.length < 16 || code.closest("pre")) return;
    const parts = code.textContent.match(/[^/]*\/|[^/]+$/g).flatMap((part) => {
      const dot = part.indexOf(".");
      return part.length > 20 && dot > 0 && /^[\w.-]+$/.test(part) ? [part.slice(0, dot), part.slice(dot)] : [part];
    });
    code.replaceChildren(...parts.flatMap((part, i) => (i ? [document.createElement("wbr"), part] : [part])));
  });

  // A short name in a sentence stays in one piece. Browsers break at a hyphen,
  // which turns `var(--color-primary)` into two chips. On the narrowest phones
  // a quiz option has room for fewer characters.
  const room = window.innerWidth < 360 ? 18 : 24;
  root.querySelectorAll("p code, li code").forEach((code) => {
    if (code.textContent.length <= room && !code.closest("pre")) code.style.whiteSpace = "nowrap";
  });

  // The same in a table, where a cell is narrower. `?show=...` broke after the `?`.
  root.querySelectorAll("td code").forEach((code) => {
    if (/^\S{1,20}$/.test(code.textContent) && !code.textContent.includes("/")) code.style.whiteSpace = "nowrap";
  });
}
