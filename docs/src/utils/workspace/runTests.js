/**
 * Runs a learner's module against a question's own tests.
 *
 * A coding question ships /practice/workspace/<slug>/{starter,solution,tests}.js,
 * and tests.js is `export default async (subject) => [{ name, pass, message? }]`.
 * The same file runs under Node against solution.js, so "solved" means one thing
 * in both places.
 *
 * The source is imported as a real ES module from a blob: URL. A bare specifier
 * such as `@runtime` resolves through the page's import map; an absolute path
 * would not, because blob: URLs have no base.
 */
export const workspaceUrl = (slug, file) =>
  new URL(`../../../practice/workspace/${slug}/${file}`, import.meta.url).href;

export async function runTests(slug, source, onLog) {
  const url = URL.createObjectURL(new Blob([source], { type: "text/javascript" }));
  const original = { log: console.log, error: console.error };
  console.log = (...args) => {
    original.log.apply(console, args);
    onLog(args.join(" "));
  };
  console.error = (...args) => {
    original.error.apply(console, args);
    onLog(`error: ${args.join(" ")}`);
  };
  try {
    const subject = await import(url);
    const tests = await import(workspaceUrl(slug, "tests.js"));
    const run = tests.default ?? tests.tests;
    if (typeof run !== "function") throw new Error("tests.js must default-export a function");
    const results = await run(subject.default ?? subject);
    if (!Array.isArray(results) || !results.length) throw new Error("tests.js returned no results");
    return results;
  } finally {
    Object.assign(console, original);
    URL.revokeObjectURL(url);
  }
}
