/** The names of docs/_plugins/import_map.rb, resolved to files. */
const docs = new URL("../../docs/", import.meta.url);

const NAMES = {
  "lit-html": new URL("assets/vendor/lit-html.mjs", docs).href,
  redux: new URL("assets/vendor/redux.mjs", docs).href,
  "redux-thunk": new URL("assets/vendor/redux-thunk.mjs", docs).href,
  reselect: new URL("assets/vendor/reselect.mjs", docs).href,
  "test-kit": new URL("./test-kit.mjs", import.meta.url).href,
};

/** Storybook uses this too (docs/.storybook/main.js). */
export const toFile = (name) =>
  name.startsWith("elegant/") ? new URL(`src/${name.slice("elegant/".length)}`, docs).href : NAMES[name];

export function resolve(specifier, context, next) {
  const url = toFile(specifier);
  return url ? { url, format: "module", shortCircuit: true } : next(specifier, context);
}
