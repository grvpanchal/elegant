#!/usr/bin/env node
// Open every story of every template's built Storybook in Chromium.
//
//   npm run check-storybooks [folder]
//
// It fails if a story shows Storybook's error screen, throws an uncaught error
// or never finishes, and if a template has no Storybook or an empty one. The
// templates are the folders in templates/, so a new one is checked by itself.
//
// `folder` holds one built Storybook a template. By default it is what gets
// published, so run `npm run build-demos` first. Playwright is the one the
// site's Storybook uses (`npm install --prefix docs`). Its browser comes from
// `npx playwright install chromium` in docs/, or CHROMIUM_PATH names another.

import fs from "node:fs";
import http from "node:http";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dir = path.resolve(process.argv[2] ?? path.join(root, "docs/_site/demos/storybooks"));
const STORY_TIMEOUT = 30_000;
// A custom element can draw, and fail, just after Storybook calls the story done.
const SETTLE = 200;

const TYPES = {
  ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript",
  ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml",
  ".png": "image/png", ".jpg": "image/jpeg", ".ico": "image/x-icon",
  ".woff": "font/woff", ".woff2": "font/woff2", ".wasm": "application/wasm",
};

// Stories get nothing from the network: a CDN that is down is not a broken story.
// Blocking it here, and not with Playwright's route(), keeps the browser's cache.
const HEADERS = {
  "content-security-policy": "default-src 'self' data: blob: 'unsafe-inline' 'unsafe-eval'",
  "cache-control": "max-age=3600",
};

function serve() {
  const server = http.createServer((req, res) => {
    const file = path.join(dir, path.normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)));
    fs.readFile(file, (error, body) => {
      if (error) return res.writeHead(404).end();
      res.writeHead(200, { ...HEADERS, "content-type": TYPES[path.extname(file)] ?? "application/octet-stream" }).end(body);
    });
  });
  return new Promise((resolve) => server.listen(0, "127.0.0.1", () => resolve(server)));
}

function loadPlaywright() {
  try {
    return createRequire(path.join(root, "docs/package.json"))("playwright");
  } catch {
    throw new Error("Playwright is not installed: npm install --prefix docs");
  }
}

// Runs in the page before Storybook does. Not every failure reaches the error
// screen or the page's own error event, so listen where each one does show up:
// Storybook announces an error in a Vue story or in a play function, then calls
// the story a success, and Stencil catches a component's error and logs it.
function watchStory() {
  const story = (globalThis.watchedStory = { done: false, errors: [] });
  const fail = (what) => (error) => { story.errors.push(`${what}: ${error?.message ?? error?.title ?? error}`); };

  let channel;
  Object.defineProperty(globalThis, "__STORYBOOK_ADDONS_CHANNEL__", {
    configurable: true,
    get: () => channel,
    set(next) {
      channel = next;
      channel.on("storyThrewException", fail("the story threw"));
      channel.on("storyErrored", fail("the story failed"));
      channel.on("playFunctionThrewException", fail("the play function threw"));
      channel.on("storyFinished", ({ status }) => {
        if (status !== "success" && !story.errors.length) fail("the story ended as")(status);
        story.done = true;
      });
    },
  });

  // Stencil logs (error, element). The templates' own logs never look like that.
  const log = console.error;
  console.error = (...args) => {
    if (args[0] instanceof Error && args.length === 2) fail("the component threw")(args[0]);
    log(...args);
  };
}

// What is wrong with one story: a list of sentences, empty when it is fine.
async function openStory(page, origin, { template, id }) {
  const uncaught = [];
  const onError = (error) => uncaught.push(`uncaught error: ${error?.message ?? error}`);
  page.on("pageerror", onError);
  try {
    await page.goto(`${origin}/${template}/iframe.html?viewMode=story&id=${encodeURIComponent(id)}`);
    await page.waitForFunction(
      () => globalThis.watchedStory.done || document.body.matches(".sb-show-errordisplay, .sb-show-nopreview"),
      null, { timeout: STORY_TIMEOUT },
    );
    await page.waitForTimeout(SETTLE);
    const { errors, shown, message } = await page.evaluate(() => ({
      errors: globalThis.watchedStory.errors,
      shown: document.body.matches(".sb-show-main"),
      message: document.querySelector("#error-message")?.textContent.trim(),
    }));
    if (!shown && !errors.length) errors.push(`error screen: ${message || "no story to show"}`);
    return [...new Set([...errors, ...uncaught])];
  } catch (error) {
    return [`did not finish: ${error.message.split("\n")[0]}`, ...uncaught];
  } finally {
    page.off("pageerror", onError);
  }
}

const templates = fs.readdirSync(path.join(root, "templates"), { withFileTypes: true })
  .filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort();
const failures = new Map(templates.map((name) => [name, []]));
const counts = new Map();
const queue = [];

for (const template of templates) {
  let entries = [];
  try {
    entries = Object.values(JSON.parse(fs.readFileSync(path.join(dir, template, "index.json"), "utf8")).entries);
  } catch (error) {
    failures.get(template).push(`no Storybook in ${path.join(dir, template)} (${error.code ?? error.message})`);
    continue;
  }
  const stories = entries.filter((entry) => entry.type === "story");
  counts.set(template, stories.length);
  if (!stories.length) failures.get(template).push("the Storybook has no stories");
  queue.push(...stories.map((story) => ({ ...story, template })));
}

if (queue.length) {
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  const server = await serve();
  const origin = `http://127.0.0.1:${server.address().port}`;
  const context = await browser.newContext();
  await context.addInitScript(watchStory);

  await Promise.all(Array.from({ length: os.availableParallelism() }, async () => {
    let page = await context.newPage();
    for (let story; (story = queue.shift());) {
      const problems = await openStory(page, origin, story);
      if (!problems.length) continue;
      failures.get(story.template).push(...problems.map((problem) =>
        `${story.title} / ${story.name} (${story.importPath})\n      ${problem}`));
      // A story that hangs would take the ones after it down too.
      await page.close();
      page = await context.newPage();
    }
  }));
  await browser.close();
  server.close();
}

for (const [template, problems] of failures) {
  console.log(`${problems.length ? "FAIL" : "ok  "} ${template}: ${counts.get(template) ?? 0} stories`);
  for (const problem of problems) console.log(`  - ${problem}`);
}
const failed = [...failures.values()].flat().length;
console.log(failed ? `\n${failed} problem${failed === 1 ? "" : "s"}` : "\nEvery story opens.");
process.exitCode = failed ? 1 : 0;
