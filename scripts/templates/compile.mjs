// Compiles templates/ from packages/ui, packages/state and packages/server.
//
//   npm run compile              write every template
//   npm run compile -- --check   write nothing, fail if templates/ is not what packages/ says
//   npm run compile -- --watch   write, and write again when a source changes
//   npm run compile -- --lock    also update the package-lock.json files that a new dependency made stale
//   npm run compile -- --force   overwrite files that were edited in templates/
//
// A template is three folders put together: packages/server/<name>, and the one ui and the one state
// module that its package.json depends on. All three mirror the template's paths, and no two of them
// have the same file. Only package.json is merged: it is the server's, with the dependencies of the
// other two in place of their names. rules.mjs checks what keeps the modules apart.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { at, files, folders, json, modulesOf, problemsIn } from "./rules.mjs";

const LOCK = "package-lock.json";
const TASKS = ["build", "build-storybook", "test", "dev", "storybook"];
const args = new Set(process.argv.slice(2));

const hash = (content) => createHash("sha256").update(content).digest("hex");
const text = (value) => `${JSON.stringify(value, null, 2)}\n`;
const git = (...params) => execFileSync("git", ["-C", at(), "-c", "core.quotePath=false", ...params], { encoding: "utf8", maxBuffer: 1 << 28 }).split("\n").filter(Boolean);

/** The template's package.json. */
function manifest(name) {
  const own = json(`packages/server/${name}/package.json`);
  const all = [own, ...modulesOf(name).map((dir) => json(`${dir}/package.json`))];
  const merge = (key, skip) => {
    const entries = all.flatMap((pkg) => Object.entries(pkg[key] ?? {})).filter(([dep]) => !dep.startsWith("@elegant/") && !skip[dep]);
    return Object.fromEntries(entries.sort(([a], [b]) => (a < b ? -1 : 1)));
  };
  const dependencies = merge("dependencies", {});
  return { ...own, dependencies, devDependencies: merge("devDependencies", dependencies) };
}

/** What a template consists of: path → { content, source, mode }. */
function build(name) {
  const out = new Map();
  for (const dir of [`packages/server/${name}`, ...modulesOf(name)]) {
    for (const file of files(dir).filter((f) => f !== "package.json")) {
      const source = `${dir}/${file}`;
      out.set(file, { content: fs.readFileSync(at(source)), source, mode: fs.statSync(at(source)).mode });
    }
  }
  return out.set("package.json", { content: Buffer.from(text(manifest(name))), source: `packages/server/${name}/package.json, or that of its ui or state module,`, mode: 0o644 });
}

/** Whether npm ci would refuse the template's lock file. */
function lockIsStale(name, out) {
  const file = `templates/${name}/${LOCK}`;
  if (!fs.existsSync(at(file))) return true;
  const root = json(file).packages[""];
  const wanted = JSON.parse(out.get("package.json").content);
  return ["name", "dependencies", "devDependencies"].some((key) => JSON.stringify(root[key]) !== JSON.stringify(wanted[key]));
}

/** Writes the template's lock file. A new template starts from that of the one it shares most packages with, so both have the same versions. */
function writeLock(name, out) {
  const dir = `templates/${name}`;
  if (!fs.existsSync(at(dir, LOCK))) {
    const packages = (pkg) => Object.keys({ ...pkg.dependencies, ...pkg.devDependencies });
    const wanted = new Set(packages(JSON.parse(out.get("package.json").content)));
    const shared = (other) => packages(json(`templates/${other}/package.json`)).filter((dep) => wanted.has(dep)).length;
    const [closest] = folders("templates").filter((other) => fs.existsSync(at("templates", other, LOCK))).sort((a, b) => shared(b) - shared(a));
    if (closest) fs.copyFileSync(at("templates", closest, LOCK), at(dir, LOCK));
  }
  execFileSync("npm", ["install", "--package-lock-only", "--ignore-scripts", "--no-audit", "--no-fund", "--prefix", at(dir)], { stdio: "inherit" });
}

/** build/ is what Turborepo works in: a package for each template, with hashes that tell it what changed. */
function writeTurborepo(names, templates) {
  fs.mkdirSync(at("build"), { recursive: true });
  fs.copyFileSync(at("scripts/templates/turbo.json"), at("build/turbo.json"));
  fs.writeFileSync(at("build", LOCK), text({ name: "templates", lockfileVersion: 3, packages: {} }));
  fs.writeFileSync(at("build/package.json"), text({
    name: "templates",
    private: true,
    packageManager: "npm@10.9.9",
    workspaces: ["*"],
    scripts: { "compile:watch": "node ../scripts/templates/compile.mjs --watch" },
  }));
  for (const old of folders("build").filter((dir) => !dir.startsWith(".") && !names.includes(dir))) fs.rmSync(at("build", old), { recursive: true });
  const runner = fs.readFileSync(at("scripts/templates/run.mjs"));
  for (const [name, out] of templates) {
    const hashes = [["run.mjs", hash(runner)], ...[...out].map(([file, { content }]) => [file, hash(content)])];
    const lock = at("templates", name, LOCK);
    if (fs.existsSync(lock)) hashes.push([LOCK, hash(fs.readFileSync(lock))]);
    fs.mkdirSync(at("build", name), { recursive: true });
    fs.writeFileSync(at("build", name, ".compiled.json"), text(Object.fromEntries(hashes.sort())));
    fs.writeFileSync(at("build", name, "package.json"), text({
      name,
      private: true,
      scripts: Object.fromEntries(TASKS.map((task) => [task, `node ../../scripts/templates/run.mjs ${task}`])),
    }));
  }
}

function compile({ check, force, lock }) {
  const names = folders("packages/server");
  const problems = problemsIn(names);
  const templates = new Map();
  let written = 0;
  for (const name of problems.length ? [] : names) {
    const out = build(name);
    const dir = `templates/${name}`;
    const stamp = fs.existsSync(at("build", name, ".compiled.json")) ? json(`build/${name}/.compiled.json`) : {};
    const there = new Set(fs.existsSync(at(dir)) ? git("ls-files", "-co", "--exclude-standard", dir).map((file) => file.slice(dir.length + 1)) : []);
    const dirty = new Set(git("status", "--porcelain", "--no-renames", "-uall", dir).map((line) => line.slice(3 + dir.length + 1)));
    const changes = [];
    for (const file of new Set([...out.keys(), ...there])) {
      const now = fs.existsSync(at(dir, file)) ? fs.readFileSync(at(dir, file)) : null;
      const next = out.get(file);
      if (file === LOCK || !(now || next) || (now && next?.content.equals(now))) continue;
      changes.push({ file, next, edited: now && dirty.has(file) && stamp[file] !== hash(now) });
    }

    const edited = changes.filter((change) => change.edited);
    if (check) {
      problems.push(...changes.map(({ file, next }) => `${dir}/${file} ${next ? `is not what ${next.source} gives` : "is in no module"}`));
    } else if (edited.length && !force) {
      problems.push(...edited.map(({ file, next }) => `${dir}/${file} was edited, and templates/ is compiled. ${next ? `Make the change in ${next.source}` : "Move it to a module in packages/"} or lose it with --force`));
      continue;
    } else {
      for (const { file, next } of changes) {
        if (next) {
          fs.mkdirSync(path.dirname(at(dir, file)), { recursive: true });
          fs.writeFileSync(at(dir, file), next.content, { mode: next.mode });
        } else {
          fs.rmSync(at(dir, file));
        }
      }
      written += changes.length;
    }

    if (lockIsStale(name, out)) {
      if (lock && !check) writeLock(name, out);
      else problems.push(`${dir}/${LOCK} is older than its package.json: npm run compile -- --lock`);
    }
    templates.set(name, out);
  }
  if (!check && templates.size) writeTurborepo(names, templates);

  for (const problem of problems) console.error(`✗ ${problem}`);
  if (!problems.length) console.log(check ? `✓ ${names.length} templates are what packages/ says` : `✓ ${names.length} templates compiled, ${written} files changed`);
  return problems.length === 0;
}

const options = { check: args.has("--check"), force: args.has("--force"), lock: args.has("--lock") };
const ok = compile(options);

if (args.has("--watch")) {
  let timer;
  const again = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      try {
        compile(options);
      } catch (error) {
        console.error(`✗ ${error.message}`);
      }
    }, 100);
  };
  fs.watch(at("packages"), { recursive: true }, again);
  console.log("watching packages/");
} else if (!ok) {
  process.exit(1);
}
