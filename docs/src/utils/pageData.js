/**
 * What Jekyll knows and a script needs, embedded as
 * <script type="application/json" id="…">. Data, not code: nothing to execute.
 */
export function pageData(id, fallback = {}) {
  const node = document.getElementById(id);
  if (!node) return fallback;
  try {
    return JSON.parse(node.textContent);
  } catch {
    return fallback;
  }
}
