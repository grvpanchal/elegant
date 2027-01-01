// npm never puts a .gitignore in a package. So before packing, each template's is copied to
// "gitignore", and index.js gives it its name back in the new project. npm runs this from
// package.json: `add` before it packs, `remove` after.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const templates = fileURLToPath(new URL("../../templates/", import.meta.url));

for (const name of fs.readdirSync(templates)) {
  const file = path.join(templates, name, ".gitignore");
  const copy = path.join(templates, name, "gitignore");
  if (process.argv[2] === "add") fs.copyFileSync(file, copy);
  else fs.rmSync(copy, { force: true });
}
