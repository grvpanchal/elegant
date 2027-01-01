#!/usr/bin/env node
require("colors");
const readLineSync = require("readline-sync");
const path = require("path");
const fse = require("fs-extra");
const pkg = require("./package.json");

const NO_CHOICE_MADE = -1;
const CURR_DIR = process.cwd();
const templatesDir = path.join(__dirname, "templates");
const templates = fse.readdirSync(templatesDir);
let index;

// In a Next.js project "npm start" serves a build, and "npm run dev" is where you begin.
const devCommand = (projectName) => {
  const { scripts } = fse.readJsonSync(path.join(CURR_DIR, projectName, "package.json"));
  return scripts.dev ? "npm run dev" : "npm start";
};

// npm drops .gitignore files, so in the package it is called "gitignore" (scripts/package).
const restoreGitignore = (destination) => {
  const packed = path.join(destination, "gitignore");
  if (fse.existsSync(packed)) {
    fse.moveSync(packed, path.join(destination, ".gitignore"), { overwrite: true });
  }
};

const installSuccessMessage = (projectName) => {
  const start = devCommand(projectName).cyan;
  console.log(`
  ${"Success!".green} Created ${projectName} at ${CURR_DIR}/${projectName}
  Inside that directory, you can run several commands:

  ${start}
    Starts the development server.

  ${"npm run build".cyan}
    Builds the app for production.

  We suggest that you begin by typing:

    ${"cd".cyan} ${projectName}
    ${"npm install".cyan}
    ${start}
  
  To run the Storybook:
    ${"npm run storybook".cyan}
  `);
};

if (!templates.length) {
  console.log("no template to choose from , templates folder is empty");
  process.exit(0);
}

// What follows the script: index.js here, and node_modules/.bin/elegant through npx.
const [firstArgument] = process.argv.slice(2);
if (firstArgument === '-v') {
  console.log(`v${pkg.version}`);
  process.exit(0);
}
const selectedTemplate = templates.find((t) => t === firstArgument);

if(!selectedTemplate) {
  index = readLineSync.keyInSelect(templates);

  if (index === NO_CHOICE_MADE) {
    process.exit(0);
  }
}

const projectName = readLineSync.question(
  "What is the name of your project? ",
  {
    limit: (input) => input.trim().length > 0,
    limitMessage: "The project has to have a name, try again",
  }
);

const confirmCreateDirectory = readLineSync.keyInYN(
  `You entered '${projectName}', create directory with this name?`
);

if (confirmCreateDirectory) {
  const template = selectedTemplate || templates[index];
  const source = path.join(templatesDir, template);
  const destination = path.join(CURR_DIR, projectName);
  fse
    .copy(source, destination)
    .then(() => restoreGitignore(destination))
    .then(() => installSuccessMessage(projectName))
    .catch((err) => console.error(err));
} else {
  console.log("Aborted creating a new template");
}
