#!/usr/bin/env node
// The rules of the component library in docs/src, checked by reading the files.
//
//   npm run check-library
//
// It needs no install and no built site. What only a browser can say (does each
// story draw, pass its play function and pass axe-core) is `npm test` in docs/.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const docs = fileURLToPath(new URL("../../docs/", import.meta.url));
const src = path.join(docs, "src");
const LEVELS = ["atoms", "molecules", "organisms", "templates"]; // a skeleton stands in for any of them
const STYLED_ONLY = ["app-tag", "app-pill", "app-logo-tile"]; // elements with a stylesheet and no script
const VENDOR = ["lit-html", "redux", "redux-thunk", "reselect", "@runtime"];
const STORYBOOK = ["storybook/test", "#storybook/parts.js", "#storybook/tokens.js"]; // what a story may use, and the site may not

const problems = [];
const fail = (file, text) => problems.push(`${path.relative(docs, file)}: ${text}`);
const read = (file) => fs.readFileSync(file, "utf8");
const files = (dir, end) =>
  fs
    .readdirSync(dir, { recursive: true })
    .filter((name) => name.endsWith(end))
    .map((name) => path.join(dir, name))
    .sort();
const code = (text) => text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|\s)\/\/.*$/gm, "$1");
const kebab = (name) => name.replace(/([a-z\d])([A-Z])/g, "$1-$2").toLowerCase();
const importsOf = (text) =>
  [...text.matchAll(/^(?:import|export)\b[^"';]*\bfrom "([^"\n]+)"|^import "([^"\n]+)"|\bimport\("([^"\n]+)"\)/gm)]
    .map(([, ...names]) => names.find(Boolean));
const tagsIn = (text) => new Set([...text.matchAll(/<(app-[\w-]+)/g)].map(([, tag]) => tag));

// 1. One folder a component, named for it, with its style and its stories.
const components = new Map(); // tag -> level
for (const level of [...LEVELS, "skeletons"]) {
  const root = path.join(src, "ui", level);
  for (const name of fs.readdirSync(root)) {
    const folder = path.join(root, name);
    if (!/^[A-Z][A-Za-z\d]*$/.test(name)) fail(folder, "a component's folder is PascalCase");
    for (const end of ["style.css", "stories.js"]) {
      if (!fs.existsSync(path.join(folder, `${name}.${end}`))) fail(folder, `has no ${name}.${end}`);
    }
    for (const file of fs.readdirSync(folder)) {
      if (!file.startsWith(`${name}.`)) fail(path.join(folder, file), `belongs in a folder named for it, not in ${name}/`);
    }
    if (fs.existsSync(path.join(folder, `${name}.component.js`))) components.set(`app-${kebab(name)}`, level);
  }
}

// 2. The registry has every element, and every file it names.
const registry = read(path.join(src, "registry.js"));
const registered = { components: new Set(), containers: new Set() };
for (const kind of Object.keys(registered)) {
  const block = registry.match(new RegExp(`export const ${kind} = \\{([\\s\\S]*?)\\n\\};`))[1];
  for (const [, tag, name] of block.matchAll(/"(app-[\w-]+)": \(\) => import\("elegant\/([^"]+)"\)/g)) {
    registered[kind].add(tag);
    if (!fs.existsSync(path.join(src, name))) fail(path.join(src, "registry.js"), `${tag} names ${name}, which is not there`);
  }
}
for (const tag of components.keys()) {
  if (!registered.components.has(tag)) fail(path.join(src, "registry.js"), `has no ${tag}`);
}
for (const tag of registered.containers) {
  if (!registered.components.has(tag)) fail(path.join(src, "registry.js"), `${tag} has a container and no component`);
}
for (const tag of STYLED_ONLY) components.set(tag, "atoms");

// 3. Every import has a file, and points the right way.
const rules = [
  // where a file is, what it may not reach, why
  [/^ui\/.*\.component\.js$/, /^(state|containers|registry)/, "a component takes props and raises events"],
  [/^ui\/.*\.stories\.js$/, /^(state|containers)/, "a story shows a component, not the application"],
  [/^state\//, /^(ui|containers)/, "state knows nothing of what draws it"],
  [/^utils\/(?!connect\.js)/, /^(ui|state|containers)/, "a utility is below every layer"],
  [/^containers\//, /^(utils\/storage|utils\/identity)/, "a container only connects; operations do the work"],
];
for (const file of files(src, ".js").filter((name) => !name.endsWith(".test.js"))) {
  const where = path.relative(src, file);
  const text = code(read(file));
  for (const name of importsOf(text)) {
    if (VENDOR.includes(name) || (STORYBOOK.includes(name) && file.endsWith(".stories.js"))) continue;
    if (!name.startsWith("elegant/")) {
      fail(file, `imports "${name}"; name it through the import map, as "elegant/…"`);
      continue;
    }
    const target = name.slice("elegant/".length);
    if (!fs.existsSync(path.join(src, target))) fail(file, `imports "${name}", which is not there`);
    for (const [from, to, why] of rules) {
      if (from.test(where) && to.test(target)) fail(file, `imports "${name}": ${why}`);
    }
  }
  if (/^(ui\/.*\.(component|stories)|containers\/.*)\.js$/.test(where)) {
    const reach = text.match(/\b(fetch\(|localStorage|sessionStorage|XMLHttpRequest)/);
    if (reach) fail(file, `uses ${reach[1]}; that is an operation's work`);
  }
  if (where.startsWith("containers/") && /\bhtml`/.test(text)) fail(file, "holds markup; that is the component's");
  if (where.endsWith(".component.js")) {
    const level = LEVELS.indexOf(where.split("/")[1]);
    for (const tag of tagsIn(text)) {
      if (!components.has(tag)) fail(file, `draws <${tag}>, which is not in the library`);
      else if (LEVELS.indexOf(components.get(tag)) >= level) fail(file, `draws <${tag}>, which is not from a lower level`);
    }
  }
}

// 4. The theme's groups are in SCARFS order, their values are used by name, and the names exist.
const theme = read(path.join(src, "ui/theme/tokens.css"));
const tokens = new Set([...theme.matchAll(/^\s*(--[\w-]+):/gm)].map(([, name]) => name));
const GROUPS = { spacer: "Spacing", color: "Colors", animate: "Animations", radius: "Radii", font: "Fonts", shadow: "Shadows" };
const order = [...tokens].map((name) => name.split("-")[2]).filter((group, i, all) => group !== all[i - 1]);
if (order.join() !== Object.keys(GROUPS).join()) fail(path.join(src, "ui/theme/tokens.css"), `has its groups as ${order.join(", ")}; SCARFS is ${Object.values(GROUPS).join(", ")}`);
/** A number that belongs to the theme: any time, any corner, and a length or a size that is one of the steps. */
const steps = (group) => [...theme.matchAll(new RegExp(`--${group}-\\d: ([\\d.]+rem);`, "g"))].map(([, value]) => value.replaceAll(".", "\\.")).join("|");
const NUMBERS = [
  ["time", /^\s*(?:transition|animation)[a-z-]*:[^;{}]*?(?<![\w.-])((?=[\d.]*[1-9])[\d.]+m?s)\b/m],
  ["corner", /^\s*border(?:-[a-z]+)*-radius:[^;{}]*?(?<![\w.-])([\d.]*[1-9]\d*(?:px|rem))\b/m],
  ["font", /^\s*font(?:-family)?: *(?! |var\(|inherit|[\d.]+rem var\()([^;]+)/m],
  ["step", new RegExp(`^\\s*(?:padding|margin|(?:row-|column-)?gap)[a-z-]*:[^;{}]*?(?<![\\w.-])(${steps("spacer")})\\b`, "m")],
  ["font size", new RegExp(`^\\s*font-size: (${steps("font-size")});`, "m")],
];
for (const file of files(src, ".css").filter((name) => !name.endsWith("tokens.css"))) {
  const text = code(read(file));
  const own = new Set([...text.matchAll(/(--[\w-]+):/g)].map(([, name]) => name));
  const raw = text.match(/#[\da-f]{3,8}\b(?![^{}]*\{)|\b(rgb|hsl)a?\(/i);
  if (raw && !/normalize|syntax/.test(file)) fail(file, `has the colour ${raw[0]}; give it a name in theme/tokens.css`);
  for (const [what, number] of NUMBERS) {
    const found = !/normalize/.test(file) && text.match(number);
    if (found) fail(file, `has the ${what} ${found[1]}; use its name in theme/tokens.css`);
  }
  for (const [, name] of text.matchAll(new RegExp(`var\\((--(?:${Object.keys(GROUPS).join("|")})[\\w-]*)`, "g"))) {
    if (!tokens.has(name) && !own.has(name)) fail(file, `uses ${name}, which theme/tokens.css does not have`);
  }
}

// 5. What the pages and the stories ask for is there.
const known = new Set([...registered.components, ...STYLED_ONLY]);
const written = ["_includes", "_layouts", "account", "blog", "book", "courses", "dashboard", "lists", "plans", "practice", "pricing", "skills", "storybook"];
for (const file of [...written.flatMap((dir) => [...files(path.join(docs, dir), ".html"), ...files(path.join(docs, dir), ".md")]), path.join(docs, "index.md")]) {
  const markup = read(file).replace(/^(```|~~~)[\s\S]*?^\1/gm, "").replace(/`[^`\n]*`/g, "");
  for (const tag of tagsIn(markup)) if (!known.has(tag)) fail(file, `writes <${tag}>, which src/registry.js does not have`);
}
const parts = new Set([...read(path.join(docs, "storybook/parts.html")).matchAll(/data-part="([^"]+)"/g)].map(([, name]) => name));
for (const file of files(src, ".stories.js")) {
  for (const [, name] of read(file).matchAll(/\bpart\("([^"]+)"/g)) {
    if (!parts.has(name)) fail(file, `asks for the part "${name}", which storybook/parts.html does not have`);
  }
}

for (const problem of problems) console.error(`FAIL ${problem}`);
if (!problems.length) console.log(`ok library: ${files(path.join(src, "ui"), ".stories.js").length} components, ${registered.components.size} elements, ${registered.containers.size} containers`);
process.exitCode = problems.length ? 1 : 0;
