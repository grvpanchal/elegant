// Make the npm package, install it, and start a project from every template, as `npx elegant` does.
//
//   npm run check-package               # what `npm publish` would send
//   npm run check-package -- elegant    # what npm serves now
//
// A project has to hold exactly the files that git has in templates/<name>, which CI builds. So it
// fails if a template is missing from the package, if npm left a file out, or if one got in that
// was only on this computer, such as a .env.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../", import.meta.url));
const place = fs.mkdtempSync(path.join(os.tmpdir(), "elegant-package-"));
const problems = [];
const run = (command, args, cwd, env) =>
  execFileSync(command, args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, ...env } });

/** Every file in a folder, except what npm installed there. */
const filesIn = (dir) => fs.readdirSync(dir, { recursive: true, withFileTypes: true })
  .filter((entry) => !entry.isDirectory())
  .map((entry) => path.relative(dir, path.join(entry.parentPath, entry.name)))
  .sort();

/** The CLI asks two questions, and nobody is here to answer. It must not ask which template. */
const answers = path.join(place, "answers.cjs");
fs.writeFileSync(answers, `
const Module = require("node:module");
const load = Module._load;
Module._load = (name, ...rest) => name !== "readline-sync" ? load(name, ...rest) : {
  question: () => process.env.PROJECT_NAME,
  keyInYN: () => true,
  keyInSelect: () => { throw new Error("it asked which template, although one was named"); },
};
`);

const reason = (error) => {
  const said = String(error.stderr || error.message);
  return said.match(/^\w*Error: .*/m)?.[0] ?? said.trim().split("\n")[0];
};

try {
  let wanted = process.argv[2];
  if (!wanted) {
    // Under "npm publish --dry-run" npm would tell this one to write nothing.
    run("npm", ["pack", "--pack-destination", place], root, { npm_config_dry_run: "false" });
    wanted = path.join(place, fs.readdirSync(place).find((file) => file.endsWith(".tgz")));
  }
  fs.writeFileSync(path.join(place, "package.json"), '{ "private": true }\n');
  run("npm", ["install", "--no-audit", "--no-fund", wanted], place, { npm_config_dry_run: "false" });

  const installed = path.join(place, "node_modules/elegant");
  const elegant = (argument, env) =>
    run(process.execPath, ["--require", answers, path.join(place, "node_modules/.bin/elegant"), argument], place, env);
  const { version } = JSON.parse(fs.readFileSync(path.join(installed, "package.json"), "utf8"));
  try {
    if (elegant("-v").trim() !== `v${version}`) problems.push("elegant -v does not print its version");
  } catch (error) {
    problems.push(`elegant -v: ${reason(error)}`);
  }

  const extra = fs.readdirSync(installed).filter((name) => !["README.md", "index.js", "package.json", "templates"].includes(name));
  if (extra.length) problems.push(`the package also holds ${extra.join(", ")}`);

  const names = fs.readdirSync(path.join(root, "templates"));
  for (const name of names) {
    const wrong = [];
    const source = path.join(root, "templates", name);
    const project = path.join(place, `my-${name}`);
    try {
      elegant(name, { PROJECT_NAME: `my-${name}` });
      const expected = run("git", ["ls-files", "-co", "--exclude-standard", "-z"], source).split("\0")
        .filter((file) => file && fs.existsSync(path.join(source, file)));
      const found = new Set(filesIn(project));
      for (const file of expected) {
        if (!found.delete(file)) wrong.push(`has no ${file}`);
        else if (!fs.readFileSync(path.join(project, file)).equals(fs.readFileSync(path.join(source, file)))) wrong.push(`has another ${file}`);
      }
      for (const file of found) wrong.push(`has ${file}, which git does not`);
    } catch (error) {
      wrong.push(reason(error));
    }
    console.log(`${wrong.length ? "FAIL" : "ok  "} ${name}`);
    problems.push(...wrong.slice(0, 5).map((text) => `${name} ${text}`), ...(wrong.length > 5 ? [`${name} and ${wrong.length - 5} more`] : []));
  }

  console.log(problems.length ? `\n${problems.join("\n")}` : `\nelegant ${version} starts a complete project from all ${names.length} templates.`);
  process.exitCode = problems.length ? 1 : 0;
} finally {
  fs.rmSync(place, { recursive: true, force: true });
}
