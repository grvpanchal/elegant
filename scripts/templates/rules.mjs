// What makes packages/ modular, checked each time the templates are compiled:
//
//   - a template is one ui module and one state module, and is named after them: <ui>-<state>
//   - a file of a template is in one of its three modules, so nothing is overridden
//   - a ui or a state module stands on its own. It imports its own files and the npm packages that
//     its own package.json names. Only packages/server knows both, so only it brings them together
//   - a state module does not know what draws it
//   - modules are interchangeable: every ui has the same components, every state the same domains
//   - the chota modules look the same: one theme, one set of Foundation pages
//   - an npm package has one version in all of packages/
import fs from "node:fs";
import { builtinModules } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const FRAMEWORKS = ["react", "react-dom", "react-redux", "vue", "lit", "haunted", "@stencil/core", "@ionic/core", "@angular/platform-browser"];
const LOOK = /^(src\/ui\/theme\.css|\.storybook\/(foundation\/|preview-head\.html))/;
const ENDINGS = ["", ".js", ".jsx", ".ts", ".tsx", ".vue", "/index.js", "/index.ts"];

export const at = (...parts) => path.join(ROOT, ...parts);
export const json = (file) => JSON.parse(fs.readFileSync(at(file), "utf8"));
export const folders = (dir) => fs.readdirSync(at(dir), { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name);

export function files(dir) {
  return fs.readdirSync(at(dir), { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile() && e.name !== ".DS_Store")
    .map((e) => path.relative(at(dir), path.join(e.parentPath, e.name)).split(path.sep).join("/"))
    .sort();
}

/** The ui and state modules a server module depends on: ["packages/state/saga", "packages/ui/chota-react"]. */
export function modulesOf(name) {
  return Object.keys(json(`packages/server/${name}/package.json`).dependencies ?? {})
    .filter((dep) => dep.startsWith("@elegant/"))
    .map((dep) => `packages/${dep.slice("@elegant/".length).replace("-", "/")}`);
}

/** Every import in a source file, comments left out. */
function importsOf(source) {
  const code = source.replace(/\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->|^\s*\/\/.*$/gm, "");
  const found = code.matchAll(/(?:\bfrom|\bimport|\bimport\(|\brequire\(|\bmock\(|@import(?: url\()?)\s*["']([^"'\s]+)["']/g);
  return [...found].map((match) => match[1].split("?")[0]);
}

const packageOf = (name) => name.split("/").slice(0, name.startsWith("@") ? 2 : 1).join("/");

/** Imports that leave the module, or that its package.json does not name. */
function strayImports(dir) {
  const { dependencies, devDependencies } = json(`${dir}/package.json`);
  const named = { ...dependencies, ...devDependencies };
  const own = new Set(files(dir));
  const problems = [];
  for (const file of [...own].filter((f) => /\.(jsx?|tsx?|mjs|vue|css|mdx)$/.test(f))) {
    for (const wanted of importsOf(fs.readFileSync(at(dir, file), "utf8"))) {
      const [, installed] = wanted.split("node_modules/");
      if (!installed && /^(\.|src\/|@\/)/.test(wanted)) {
        const target = wanted.startsWith(".") ? path.posix.join(path.posix.dirname(file), wanted) : wanted.replace("@/", "src/");
        if (!ENDINGS.some((ending) => own.has(target + ending))) problems.push(`${dir}/${file} imports ${wanted}, which is not in ${dir}`);
      } else {
        const name = packageOf(installed ?? wanted);
        if (!name.startsWith("node:") && !builtinModules.includes(name) && !named[name]) problems.push(`${dir}/${file} imports ${name}, which ${dir}/package.json does not name`);
      }
    }
  }
  return problems;
}

/** Says which modules lack something that another one has. */
function differences(dirs, partsOf, what) {
  const parts = new Map(dirs.map((dir) => [dir, new Set(partsOf(dir))]));
  const all = new Set([...parts.values()].flatMap((set) => [...set]));
  return [...all].flatMap((part) => dirs.filter((dir) => !parts.get(dir).has(part)).map((dir) => `${dir} has no ${what(part)}, and another module has`));
}

export function problemsIn(names) {
  const problems = [];
  const [ui, state] = ["ui", "state"].map((kind) => folders(`packages/${kind}`).map((name) => `packages/${kind}/${name}`));

  const used = new Set();
  for (const name of names) {
    const modules = modulesOf(name);
    for (const dir of modules) used.add(dir);
    const parts = [ui, state].map((dirs) => modules.filter((dir) => dirs.includes(dir)).map((dir) => path.basename(dir)));
    if (modules.length !== 2 || parts.flat().length !== 2 || name !== parts.flat().join("-")) {
      problems.push(`packages/server/${name} has to depend on one ui and one state module and be named <ui>-<state>, and it depends on ${modules.join(" and ") || "none"}`);
    }
    const from = new Map();
    for (const dir of [`packages/server/${name}`, ...modules].filter((dir) => fs.existsSync(at(dir)))) {
      for (const file of files(dir).filter((f) => f !== "package.json")) {
        if (from.has(file)) problems.push(`${file} is in ${from.get(file)} and in ${dir}: nothing is overridden, so keep one`);
        from.set(file, dir);
      }
    }
  }
  for (const name of folders("templates")) if (!names.includes(name)) problems.push(`templates/${name} has no packages/server/${name}, so nothing compiles it`);

  const versions = new Map();
  for (const dir of [...ui, ...state, ...names.map((name) => `packages/server/${name}`)]) {
    const { name, dependencies = {}, devDependencies = {} } = json(`${dir}/package.json`);
    for (const [dep, version] of Object.entries({ ...dependencies, ...devDependencies })) {
      const first = versions.get(dep) ?? versions.set(dep, { version, dir }).get(dep);
      if (first.version !== version) problems.push(`${dep} is ${first.version} in ${first.dir} and ${version} in ${dir}: use one`);
    }
    if (dir.startsWith("packages/server/")) continue;
    if (name !== `@elegant/${dir.slice("packages/".length).replace("/", "-")}`) problems.push(`${dir}/package.json has the wrong name: ${name}`);
    if (!used.has(dir)) problems.push(`${dir} is in no template`);
    problems.push(...strayImports(dir));
    if (state.includes(dir)) problems.push(...FRAMEWORKS.filter((dep) => dependencies[dep] ?? devDependencies[dep]).map((dep) => `${dir} depends on ${dep}: state does not know what draws it`));
  }

  problems.push(...differences(ui, (dir) => files(dir).map((file) => /^src\/ui\/(\w+\/\w+)\//.exec(file)?.[1]).filter(Boolean), (part) => part));
  problems.push(...differences(state, (dir) => files(dir).map((file) => /\/state\/(\w+)\//.exec(file)?.[1]).filter(Boolean), (part) => `${part} state`));

  const [first, ...others] = ui.filter((dir) => path.basename(dir).startsWith("chota-"));
  for (const file of files(first).filter((f) => LOOK.test(f))) {
    for (const dir of others) {
      if (!fs.existsSync(at(dir, file)) || !fs.readFileSync(at(dir, file)).equals(fs.readFileSync(at(first, file)))) problems.push(`${dir}/${file} is not the same as ${first}/${file}: the chota modules share one look`);
    }
  }
  return problems;
}
