---
title: Atomic Design
layout: doc
slug: atomic-design
reviewed: 2026-12-24
---

# Atomic Design

> - Five named levels, from a single control up to a whole screen
> - One direction: a component imports from its own level or a lower one
> - The folder states the level, so the path carries the rules

## Key Insight

Atomic design sorts an interface into five levels: atoms, molecules, organisms, templates and pages, each built from smaller ones. Brad Frost chose the names because they carry an order, which words like "component" and "module" do not. In the Elegant templates the first four levels are folders under `src/ui`, and the order becomes a rule: imports point down.

For an agent, those folder names are the cheapest context in the repository. The path `src/ui/molecules/FilterGroup/` says what the component is, what it may import and which instructions apply to it, before the file is opened.

## Detailed Description

### Five levels, four of them in `src/ui`

| Level | Its job | Components it imports |
| --- | --- | --- |
| [Atom](atom.html) | One thing, drawn from props | Other atoms |
| [Molecule](molecule.html) | Several atoms, one job | Atoms |
| [Organism](organism.html) | A section, given data and `events` | Molecules, atoms, skeletons |
| [Template](template.html) | Layout with slots | None |
| [Page](../server/page.html) | One screen | A template and containers |

The last column is what the import lists in the templates really say, and two rows surprise people. A template does not sit on top of the organisms: `Layout` receives its sections as children and names none of them. And a page lives outside `src/ui`: in `src/pages` as a rule, in `src/views` for Lit, in `src/app` for Next.js and in `App.vue` for Vue. It is the one place where the layout meets the [containers](../server/container.html).

`src/ui` holds two more things that are not levels. `skeletons/` has the [loading placeholders](skeleton.html) an organism shows while it waits. `theme.css` has the [design tokens](theme.html), which are values and not components.

### The rule this architecture adds

Frost's book gives you the vocabulary. It says plainly that atomic design "has nothing to do with web-specific subjects like CSS or JavaScript architecture". The folders and the import rule are this architecture's own addition: **a component may import from its own level or any lower one, and never from a higher one.**

Down does not mean one step at a time. The `TodoList` organism imports the `Alert` atom directly, and that is fine. The `SiteHeader` organism imports no component at all. You never need to wrap an atom in a molecule only to fill the gap.

The rule tells you how far a change travels. Edit an atom and anything above it may move. Delete an organism and nothing below it can break.

### Choosing a level

Ask these in order and stop at the first yes.

1. Does it lay out a whole page from content that is passed in? It is a template.
2. Is it a section of the screen that a container feeds with data and an `events` object? It is an organism.
3. Does it group several controls or rows for one job? It is a molecule.
4. Otherwise it draws one thing, and it is an atom. A `Button` that shows a `Loader` is still one button.

Size is not on the list. In `chota-react-redux` the `SiteHeader` organism is 18 lines and the `AddTodoForm` molecule is 50.

### When the level is unclear

`TodoItem` is the templates' own hard case. It draws one todo, which sounds like an atom, out of a checkbox and two icon buttons, which makes it a molecule by question 3. All eleven templates keep it in `atoms/`, and the imports point down under either name.

When both answers are defensible, take the lower level, write it down and carry on. A component filed too low announces itself: the day it needs a molecule, the import check fails and you promote it. A component filed too high raises no alarm, and the levels below it can never use it.

The labels themselves are open to change. A Qt article from November 2025 quotes Frost on them: they "have never been the point, and we don't really use them in our work". Rename the folders if your team prefers other words, but choose names that show which one is lower.

### What the folder does for an agent

The path also selects instructions. The [`ui-molecule`](/skills/ui-molecule/SKILL.md) skill lists `**/molecules/**/*` in its `paths` field, and Claude Code activates a skill when the agent works on a file that matches. File a form under `atoms/` and the next edit is guided by the atom rules.

Leave the levels out of the task and three things go wrong. The agent opens a new `src/components/` folder, because nobody named the right one. It writes a second text input, because it did not know about `Input`. Or it finds the component it wants one level up and imports it. All three compile and look right on screen.

### A vocabulary, not a build order

Frost warns against reading the levels as "Step 1: atoms; Step 2: molecules". Start from the screen instead. List the components it needs, give each a level, and mark which ones exist. That list is ten lines long, and correcting a level there costs one word.

The page is also where real content tests the levels below. When a very long todo breaks the layout, the fix belongs in `TodoItem`, not in a style on the page.

## Code Examples

### Basic Example: One screen, from page to atom

Four files from the same template. Follow the imports: none of them lands above the file it is written in.

```jsx
// templates/chota-react-redux/src/pages/index.jsx
import SiteHeaderContainer from "../containers/SiteHeaderContainer";
import Layout from "../ui/templates/Layout/Layout.component";
import TodoFiltersContainer from "../containers/TodoFiltersContainer";
import TodoListContainer from "../containers/TodoListContainer";

export default function HomePage() {
  return (
    <Layout>
      <SiteHeaderContainer />
      <TodoListContainer />
      <TodoFiltersContainer />
    </Layout>
  );
}
```

`TodoListContainer` reads the store and renders one organism:

```jsx
// templates/chota-react-redux/src/ui/organisms/TodoList/TodoList.component.jsx
import Alert from "../../atoms/Alert/Alert.component";
import AddTodoForm from "../../molecules/AddTodoForm/AddTodoForm.component";
import TodoItems from "../../molecules/TodoItems/TodoItems.component";
import Skeleton from "../../skeletons/Skeleton/Skeleton.component";

export default function TodoList({ todoData, events }) {
  // ...
          <TodoItems
            todos={todoData.todoItems || []}
            onToggleClick={onTodoToggleUpdate}
            onDeleteClick={onTodoDelete}
            onEditClick={onTodoEdit}
            isDisabled={todoData.isActionLoading}
          />
  // ...
}
```

The molecule turns the list into rows:

```jsx
// templates/chota-react-redux/src/ui/molecules/TodoItems/TodoItems.component.jsx
import "./TodoItems.style.css";

import TodoItem from "../../atoms/TodoItem/TodoItem.component";
import { propTypes } from "./TodoItems.type";

const TodoItems = ({ todos, isDisabled, onToggleClick, onEditClick, onDeleteClick }) => {
  return todos && todos.length ? (
    <ul className="todo-items">
      {todos.map((todo) => (
        <TodoItem
          key={todo.id}
          id={todo.id}
          {...todo}
          isDisabled={isDisabled}
          onToggleClick={() => onToggleClick(todo)}
          onEditClick={() => onEditClick(todo)}
          onDeleteClick={() => onDeleteClick(todo.id)}
        />
      ))}
    </ul>
  // ...
```

And the row, the hard case from above, reaches only sideways, to other atoms:

```jsx
// templates/chota-react-redux/src/ui/atoms/TodoItem/TodoItem.component.jsx
import "./TodoItem.style.css";

import Input from "../Input/Input.component";
import IconButton from "../IconButton/IconButton.component";
import { propTypes } from "./TodoItem.type";
// ...
```

The import paths are all you need to review the direction. A path that starts with `../../organisms/` inside `molecules/` is a mistake whatever the component does.

### Advanced Example: The direction as a lint rule

The templates do not ship this file, and it needs no plugin. ESLint's own `no-restricted-imports` accepts patterns, so one table holds the whole hierarchy:

```js
// eslint.config.js, ESLint 9 or later
const outside = ["containers", "state", "pages", "views"];
const higher = {
  atoms: ["molecules", "organisms", "templates", ...outside],
  molecules: ["organisms", "templates", ...outside],
  organisms: ["templates", ...outside],
  templates: outside,
};

export default Object.entries(higher).map(([level, folders]) => ({
  files: [`src/ui/${level}/**/*.{js,jsx}`],
  languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
  rules: {
    "no-restricted-imports": ["error", {
      patterns: [{
        group: folders.map((folder) => `**/${folder}`),
        message: `Imports point down. This file is in ${level}/.`,
      }],
    }],
  },
}));
```

With this config, `npx eslint src/ui` passes in `chota-wc-saga` on ESLint 10. Import `FilterGroup` into its `Button` and the run fails on that line, with your message in the output. An agent that runs the linter then reads the rule at the moment it breaks it.

In a TypeScript project, use the typescript-eslint version of the rule. It has an `allowTypeImports` option, and we leave it off. In the Angular and Stencil templates `TodoList` describes its data in `TodoList.type.ts`, next to the component. TypeScript still compares that type with the store's, in the container, where the two meet.

## Context Engineering

What an agent needs here is a map, and the map is small: every template has sixteen UI components, in the same five folders. Show the names and one worked chain. The source of the other components can wait until one of them is used.

### What the agent needs to see

| Context | Why it earns its place |
| --- | --- |
| Output of `ls src/ui/*` | The levels and every component that already exists, in about 30 lines |
| `src/ui/organisms/TodoList/TodoList.component.jsx` | Its four imports show what an organism may use: atoms, molecules, skeletons |
| `src/pages/index.jsx` | Shows that a page joins a template to containers and holds nothing else |
| The skill for the level, such as [`ui-molecule`](/skills/ui-molecule/SKILL.md) | The rules inside one level; this page only covers the order between them |
| Your component list, with levels | The one decision the repository cannot make for the agent |

**Leave out** the chemistry. An agent told that "molecules are groups of atoms bonded together" still has to guess a folder. Leave out the rules of the levels you are not touching as well. With all of them loaded, a line about form state in molecules and a line about stateless atoms both look like advice for the file in hand.

### A rule worth writing down

```markdown
## UI levels (src/ui)
- Order, lowest first: atoms, molecules, organisms.
- Import from the same level or a lower one, never a higher one. Skipping a level is fine.
- templates/ is layout with slots and imports no component.
- Nothing in src/ui imports from state/, containers/ or pages/, not even a type.
- Run `ls src/ui/*` before adding a component. Reuse what is there.
- Add no other folder: no src/components, no src/ui/common.
- No screen names in src/ui: TodoList, not HomeTodoList.
- Level unclear? Take the lower one and say so in the summary.
```

### How to check the result

- **Direction.** From the root of a template, these print nothing in all eleven, stories and tests included:

  ```bash
  grep -rnE "/(molecules|organisms|templates)/" src/ui/atoms
  grep -rnE "/(organisms|templates)/" src/ui/molecules
  grep -rnE "/templates/" src/ui/organisms
  ```

- **Tags.** Stencil components name each other by tag, so an import search proves nothing there. Search for `<app-` in `src/ui/atoms/*/*.component.tsx`: the only hits are `app-loader` and `app-icon-button`, which are both atoms.
- **Folders.** `ls src/ui` prints `atoms molecules organisms skeletons templates theme.css`. The shadcn templates add `shadcn`, the parts their atoms are made of, and the Material UI one has `theme.js` in place of `theme.css`. Any other new name in that line is a new layer that nobody agreed to.
- **Drift.** `grep -lE "from ['\"]\.\./[A-Z]" src/ui/atoms/*/*.component.jsx` lists the atoms that draw other atoms. The `chota-react-*` templates have four: `Alert`, `Button`, `IconButton` and `TodoItem`. When a change adds a fifth, ask whether it is a molecule.

## Common Mistakes

### 1. Importing upwards to reuse something
**Mistake:** The component you want lives one level up, so the lower one imports it.

```jsx
// ❌ BAD: molecules/Dialog now depends on one organism
import TodoList from "../../organisms/TodoList/TodoList.component";

const Dialog = ({ todoData, events, onClose }) => (
  <dialog open>
    <TodoList todoData={todoData} events={events} />
    <Button onClick={onClose}>Close</Button>
  </dialog>
);
```

```jsx
// ✅ GOOD: the molecule leaves a hole and the page fills it
const Dialog = ({ children, onClose }) => (
  <dialog open>
    {children}
    <Button onClick={onClose}>Close</Button>
  </dialog>
);

// in src/pages/index.jsx
<Dialog onClose={closeDialog}>
  <TodoListContainer />
</Dialog>
```

**Why it matters:** The first `Dialog` needs todo data to open, so the next dialog in the app will be a copy of it. Passing children lets a low level show a high one without knowing its name. `Layout` works the same way.

### 2. Filing by size
**Mistake:** Choosing the folder by how big the file looks.

```text
❌ BAD: long means organism, short means atom
src/ui/organisms/AddTodoForm/   50 lines
src/ui/atoms/SiteHeader/        18 lines, imports no component
```

```text
✅ GOOD: the job decides
src/ui/molecules/AddTodoForm/   one input and one button, one job
src/ui/organisms/SiteHeader/    a section, fed by SiteHeaderContainer
```

**Why it matters:** Length changes with every edit, and the job does not. A form filed as an organism is closed to every molecule. A header filed as an atom invites any button to import it.

### 3. Rebuilding an atom inside a molecule
**Mistake:** Writing the raw elements again, because the task never mentioned that the atoms exist.

```jsx
// ❌ BAD: a second input and a second button
const SearchForm = ({ onSearch }) => (
  <form onSubmit={onSearch}>
    <input className="search-input" name="query" />
    <button className="search-button">Search</button>
  </form>
);
```

```jsx
// ✅ GOOD: the atoms the listing already shows
import Input from "../../atoms/Input/Input.component";
import Button from "../../atoms/Button/Button.component";

const SearchForm = ({ onSearch, isLoading }) => (
  <form onSubmit={onSearch}>
    <Input type="search" name="query" />
    <Button className="button primary" type="submit" isLoading={isLoading}>
      Search
    </Button>
  </form>
);
```

**Why it matters:** The raw version looks the same and has already lost two things: the hidden label that `Input` draws and the `Loader` that `Button` shows while it waits. No import points the wrong way, so the direction check stays green. Search for raw `<input` and `<button` in `src/ui/molecules` instead: the React templates have none.

### 4. Asking for a level instead of a screen
**Mistake:** Turning the five levels into five tasks.

```text
❌ BAD
Build the atoms and molecules we will need for the settings page.
```

```text
✅ GOOD
The settings page needs a profile form and a theme switch.
List the components it needs: level, name, existing or new.
Do not write code until I have confirmed the list.
```

**Why it matters:** The first prompt gives no way to know when to stop, so you get a `Toggle`, a `Badge` and a `Tooltip` that no screen uses. The second gives you the levels to correct while they are still words.

## Quick Quiz

{% include quiz.html id="atomic-design-1"
   question="A Dialog molecule must show the TodoList organism on one screen. How do you keep the imports pointing down?"
   options="A|Import TodoList into Dialog, because it is used only once;;B|Move Dialog to <code>src/pages</code>;;C|Let Dialog render its children and pass the todo list in from the page;;D|Copy the list markup into Dialog"
   correct="C"
   explanation="Children let a low level show a high one without importing it. The page already knows both, so it is the right place to join them. Layout does the same for whole sections." %}

{% include quiz.html id="atomic-design-2"
   question="A notification row draws an icon, a text and a dismiss button. Half the team says atom, half says molecule. What now?"
   options="A|File it as an atom, note why, and promote it if it ever needs a molecule;;B|Add a folder between atoms and molecules for components like this one;;C|Count its lines and use the average of each folder;;D|Make it an organism, so that nothing can import it by accident"
   correct="A"
   explanation="Both answers keep the imports pointing down, so the lower one is safe, and the import check will tell you when it stops being right. A new folder adds a level that no rule describes." %}

{% include quiz.html id="atomic-design-3"
   question="An agent is about to build a settings screen. What is the cheapest way to stop it writing a second text input?"
   options="A|The full source of every atom;;B|A definition of each of the five levels;;C|The settings reducer and its selectors;;D|The output of <code>ls src/ui/*</code>"
   correct="D"
   explanation="The names are enough to show that Input exists. The agent can open that one file when it needs the props. Definitions explain what an atom is, but not which ones you have." %}

{% include quiz.html id="atomic-design-4"
   question="In review you see an organism that imports an atom directly, with no molecule in between. What do you say?"
   options="A|Wrap the atom in a molecule first;;B|Nothing, because lower is lower;;C|Move the organism down a level;;D|Accept it only if the atom is stateless"
   correct="B"
   explanation="The rule is about direction, not about distance. TodoList imports Alert in the same way. A wrapper that only fills the gap adds a file and a name, and no behaviour." %}

{% include quiz.html id="atomic-design-5"
   question="A form was filed under <code>ui/atoms</code> by mistake. It renders correctly. What happens on the next edit?"
   options="A|The build fails, because an atom cannot contain a form;;B|Skills that match on the path load the atom rules for a molecule;;C|Its story stops rendering;;D|The import check fails, because the form uses other atoms"
   correct="B"
   explanation="The folder selects the instructions. No tool complains, because the imports still point down, so the agent follows rules written for a single control and may strip out form state that belongs there." %}

## References

- [Atomic Design, chapter 2: Atomic Design Methodology](https://atomicdesign.bradfrost.com/chapter-2/), Brad Frost: the five levels, and why the names imply an order
- [Atomic Design Systems: Why the Labels Don't Matter](https://www.qt.io/software-insights/atomic-design-systems-why-the-labels-dont-matter), Peter Rohles, Qt, November 2025, updated March 2026: includes Frost's own answer about the labels
- [Extending Atomic Design](https://bradfrost.com/blog/post/extending-atomic-design/), Brad Frost, July 2019: where design tokens fit, and adding or renaming levels
- [no-restricted-imports](https://eslint.org/docs/latest/rules/no-restricted-imports), ESLint documentation
- [Skills: frontmatter reference](https://code.claude.com/docs/en/skills#frontmatter-reference), Claude Code documentation: how `paths` activates a skill
- [Folder structure should follow architecture, not file type](/blog/folder-structure-follows-architecture.html): the same idea for the whole of `src`
- [Atom](atom.html): the lowest level, and the strictest
- [Organism](organism.html): the level that a container feeds
