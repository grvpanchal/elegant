// Runs one of a template's own scripts, for Turborepo:  node run.mjs build | build-storybook | test | dev | storybook
//
// Turborepo starts it in build/<name>. The script runs in templates/<name>, on the dependencies that
// npm ci puts there, so what is built and tested is what someone gets who starts from the template.
// What a build writes is copied to build/<name>, where Turborepo caches it.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

const here = process.cwd();
const name = path.basename(here);
const template = path.join(here, "../../templates", name);
const task = process.argv[2];
const OUTPUT = { build: { from: ["build", "dist", "out"], to: "dist" }, "build-storybook": { from: ["storybook-static"], to: "storybook-static" } }[task];

const has = (file) => fs.existsSync(path.join(template, file));
const env = { ...process.env };
if (task === "test") env.CI = "true";
// The demos are files in a folder of the site. Next.js makes a server unless it is told that.
if (task === "build" && has("next.config.mjs")) Object.assign(env, { NEXT_OUTPUT: "export", NEXT_BASE_PATH: `/demos/${name}` });

function npm(...params) {
  const { status } = spawnSync("npm", params, { cwd: template, stdio: "inherit", env });
  if (status !== 0) process.exit(status ?? 1);
}

/** npm ci, when the lock file is not the one that was installed. Tasks of one template can start together, so one installs. */
async function install() {
  const lock = createHash("sha256").update(fs.readFileSync(path.join(template, "package-lock.json"))).digest("hex");
  const installed = path.join(template, "node_modules/.elegant-lock");
  const busy = path.join(here, ".installing");
  const done = () => fs.existsSync(installed) && fs.readFileSync(installed, "utf8") === lock;
  const alive = (pid) => {
    try {
      return process.kill(pid, 0);
    } catch {
      return false;
    }
  };
  while (!done()) {
    try {
      fs.writeFileSync(busy, String(process.pid), { flag: "wx" });
    } catch {
      if (!alive(Number(fs.existsSync(busy) && fs.readFileSync(busy, "utf8")) || process.pid)) fs.rmSync(busy, { force: true });
      await sleep(250);
      continue;
    }
    process.on("exit", () => fs.rmSync(busy, { force: true }));
    npm("ci", "--no-audit", "--no-fund", "--prefer-offline");
    fs.writeFileSync(installed, lock);
    fs.rmSync(busy, { force: true });
  }
}

await install();
for (const dir of OUTPUT?.from ?? []) fs.rmSync(path.join(template, dir), { recursive: true, force: true });
// Every template's test script runs once and ends, except Angular's, which waits for changes.
const once = task === "test" && has("angular.json") ? ["--", "--watch=false", "--browsers=ChromeHeadless"] : [];
const { scripts } = JSON.parse(fs.readFileSync(path.join(template, "package.json"), "utf8"));
npm("run", scripts[task] ? task : "start", ...once);
if (OUTPUT) {
  const built = OUTPUT.from.map((dir) => path.join(template, dir)).find((dir) => fs.existsSync(dir));
  if (!built) throw new Error(`${name}: ${task} wrote none of ${OUTPUT.from.join(", ")}`);
  fs.rmSync(path.join(here, OUTPUT.to), { recursive: true, force: true });
  fs.cpSync(built, path.join(here, OUTPUT.to), { recursive: true });
}
