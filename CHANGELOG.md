# Changelog

This page lists what changed on [elegantfrontend.training](https://elegantfrontend.training), newest first. It is written for learners: it says what you can now do, and it is not a list of commits. Links are paths on the site.

The record starts on 2026-09-20, the day the practice site went live. The seven templates (`npx elegant`) and the 45 Agent Skills came before that; you will find them in the [README](https://github.com/grvpanchal/elegant#readme) and [`skills/`](https://github.com/grvpanchal/elegant/tree/master/skills).

## 2027-01-01

### Product
- **A new project starts with its `.gitignore`,** from version 0.1.0 of `npx elegant`. npm leaves that file out of a package, so your first commit could include `node_modules`. The Angular one also covers Angular's own cache now.
- **The [home page](/) lists the most popular stacks first.** The template picker now opens on shadcn/ui, React and Zustand.

## 2026-12-30

### Product
- **Three new boilerplates, on shadcn/ui, Next.js and Material UI.** Pick them on the [home page](/) to open their demos and Storybooks.
  - `npx elegant shadcn-react-zustand` is React with [shadcn/ui](https://ui.shadcn.com), Tailwind and Zustand. `npx shadcn add` works in it from the start.
  - `npx elegant shadcn-next-zustand` is the same UI and the same store in [Next.js](https://nextjs.org). It is the first template that sends real HTML, with skeletons where the todos will be. Compare the two to see what a server changes: see [SSR](/server/ssr.html) and [SSG](/server/ssg.html).
  - `npx elegant mui-react-rtk` is React with [Material UI](https://mui.com/material-ui/) and Redux Toolkit, for a company that already works with both.
  - Each has an `AGENTS.md`, so your coding agent knows the layers, the commands and the Agent Skills to read.
- **`npx elegant <name>` now starts with the template you name.** It used to show the whole list anyway.
- **The term pages now cover all eleven templates.** Where a new one works differently, the page says so.
- **Every boilerplate is now three modules.** `chota-react-saga` is the `chota-react` UI, the `saga` state and a server that joins them, each in [its own folder](https://github.com/grvpanchal/elegant/tree/master/packages). The UI does not know the store and the store does not know the UI, and a check keeps it so. Open `packages/state` to read Redux, Redux Toolkit, Redux Saga, Zustand, Pinia and NgRx side by side. You still get one complete project from `npx elegant`.
- **One Redux Saga module, three frameworks.** The React, Lit and Stencil templates now use the same state files and the same tests.
- **A fix now reaches every template that needs it.** The four React templates had drifted apart. They now share the same components, and each project is named after its template.
- **The Lit template is tested with Vitest,** like the others, in a real browser.
- **The Vue template's Storybook opens again.** Its stories did not load on this site.

## 2026-12-29

### Product
- **See what this site is made of.** The new [component library](/storybook/) shows all 72 pieces, from a button to a whole page, arranged as [atoms, molecules, organisms and templates](/ui/atomic-design.html). Change a component's settings, watch the events it sends, read its HTML and see its accessibility checks.
- **The theme comes first in every Storybook.** Ours, and the one in each of the eight templates, now opens with Foundation: spacing, colours, animations, radii, fonts and shadows, a page for each, with every variable, its value and a sample. The order is called SCARFS, after the first letters. A template's `src/ui/theme.css` follows it too, so a new brand is one file. [Theme](/ui/theme.html) explains how to use it.
- **Dark mode is easier on the eyes** in the seven chota templates: the loading placeholder is no longer almost white on a dark page.
- **The site now follows its own lessons.** Its parts are [custom elements](/ui/element.html), its state is one [store](/state/store.html), and its code is plain ES modules with an import map and no build step. Open any file from your browser's developer tools and you are reading the source.
- **Small text is easier to read,** and more of the site works with a screen reader: quiz choices are read as one group, and the handle that resizes the code box says how tall it is.

## 2026-12-25

### Product
- **A quiz no longer gives the answer away.** If you press Submit before choosing, it only asks you to choose.
- **The Agent Skill card is now one slim row.** On a desktop it stays under the header with the page title once you scroll past the heading.
- **The code tabs match the site.** The old blue is gone.
- **Practice, Plans, Lists, Playbooks and Blog now look like Courses.** They use the same cards, buttons and readable text colours.
- **Every page has a proper footer.** It links the terminology, everything under Learn, the Agent Skills and the project on GitHub.
- **Broken pictures are gone.** Playbooks and company guides no longer open with a missing logo, and 43 blog posts show their cover again.

## 2026-12-24

### Content
- **All 45 term pages are rewritten for building with an AI agent.** Start at [UI](/ui/), [Server](/server/) or [State](/state/).
  - Every page has a new Context Engineering section: which files to show an agent and why, what to leave out, a rule you can paste into your own `CLAUDE.md` or `AGENTS.md`, and how to check what comes back.
  - "What an agent gets wrong here" names the mistake to look for in review.
  - Most code now comes from the templates you get with `npx elegant`, with the file path on the first line.
  - Advice that has aged is gone: React Router 8, Next.js 16, React 19 and the current browser features are in.
  - The matching Agent Skills, course lessons, practice answers and blog posts now say the same thing.

### Product
- **Easier to read on a phone.** Long titles and file names no longer break in the middle of a word, tables scroll inside the page, and links written as code look like links.
- **Quizzes match the rest of the site.** The choice you picked, the right answer and a wrong one each have their own colour, and the keyboard focus goes round the whole choice.
- **Code tabs work from the keyboard,** and the first framework is selected when the page opens.
- **An eighth template: Stencil.** `npx elegant stencil-wc-saga` gives you the same todo app and the same layers, built with [Stencil](https://stenciljs.com), its [Ionic](https://ionicframework.com/docs/components) components in Elegant's colours, and Redux Saga. Compare it with `chota-wc-saga` to see one architecture under two component libraries. Pick it on the [home page](/) to open its demo and its Storybook.

## 2026-10-20

### Content
- **Four free courses with 28 lessons, and no signup.** They are [UI layer](/courses/ui-layer/), [State layer](/courses/state-layer/), [Server layer](/courses/server-layer/) and [Harnessing AI with Agent Skills](/courses/agent-skills/).
  - Each lesson teaches one term and links the Agent Skill that encodes it, plus a practice question to try next.
  - Each lesson shows its reading time and links to the lessons before and after it.
  - When you mark a lesson complete, the course page shows your progress.
  - Start at [Courses](/courses/).

### Product
- **[Dashboard](/dashboard/).** It shows:
  - the questions you have solved, by format, difficulty and layer;
  - your streak and your last twelve weeks of activity;
  - your progress through courses, study plans and terms;
  - the question to do next.

  Your browser works all of this out from the progress you have saved.
- **[Sign in](/account/) and [create an account](/account/create/) are separate, shorter pages.** Each one is a heading, two fields and one button. Resetting your password or getting a sign-in link by email is one click away, and the email that confirms a new account signs you in.
- **Where your progress is kept.** The dashboard and the [account page](/account/) now tell you where your progress is: synced to your account, or on this device only.
- **[Agent Skills](/skills/) on one page.** All 45 skills, grouped by UI, Server and State. Each card links to its
  term, has the command that installs the skill into your coding agent, and has a download link for the `SKILL.md`.
  The "downloadable skills" link at the end of every blog post now opens this page instead of a missing one.
- **A preview when you share a link.** On LinkedIn, X and in search results, a link to any page now shows the Elegant
  card and a one-line description of that page.

### Community
- **The repository now has a public [roadmap](https://github.com/grvpanchal/elegant/blob/master/ROADMAP.md) and a [contribution guide](https://github.com/grvpanchal/elegant/blob/master/CONTRIBUTING.md).** It also has [issue forms](https://github.com/grvpanchal/elegant/issues/new/choose) for three things: reporting a bug, correcting a lesson, and asking for a skill or a question.

## 2026-10-11

### Content
- ***Elegant Frontend*, the whole glossary as one free PDF book.** It has three parts (UI, Server and State) and one chapter per term. Each chapter gives:
  - the term's summary and key insight;
  - a code example;
  - the common mistakes;
  - the key principles and quality gates of the term's Agent Skill.

  Download it from the [book page](/book/) or from the home page.

### Product
- **A redesigned home page** that uses the same visual language as the rest of the site.
- **Sharper icons** for every term.

## 2026-09-20

### Content
- **The [practice bank](/practice/): 47 questions in five formats.** There are 12 quiz, 13 coding, 10 UI-coding, 6 system-design and 6 harness questions. Each coding question runs its tests in a workspace in your browser. Press Ctrl+Enter (Cmd+Enter on a Mac) to run them.
- **[Study plans](/plans/).** Each plan's time budget adds up to the questions it contains, and finishing a plan earns a printable certificate.
- **Three [curated lists](/lists/)** that tell you where to start.
- **Interview-loop guides** for [Google](/guides/google-frontend-loop.html), [Meta](/guides/meta-frontend-loop.html), [Amazon](/guides/amazon-frontend-loop.html) and [Stripe](/guides/stripe-frontend-loop.html). Each guide maps the company's rounds to questions in the bank.
- **The [blog](/blog/): 101 posts on frontend architecture in the AI era.** Each post has a code example, a diagram and a practice question.

### Product
- **An [account page](/account/).** You can keep your progress under a named profile in this browser, and export it as a file to move it to another one. You never need an account to learn.
- **A menu that works on phones.**
- **A home page that leads with the harness.**
