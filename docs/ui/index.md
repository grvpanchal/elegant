---
title: The UI Side
layout: topics
slug: ui
description: What the user sees, built from small parts that know nothing about where the data comes from
---
## The approach

The UI side draws what it is given and reports what the user did. It does not fetch, and it does not know which store the application uses. That is what makes a component reusable, and what makes it small enough to hand to an agent with everything it needs in view.

### Folder structure

This is `src/ui` in the [chota-react-redux](https://github.com/grvpanchal/elegant/tree/master/templates/chota-react-redux) template. Every template uses the same folders.

```text
src/ui/
├── atoms/
│   └── Button/
│       ├── Button.component.jsx
│       ├── Button.stories.js
│       ├── Button.style.css
│       ├── Button.test.jsx
│       └── Button.type.js
├── molecules/     AddTodoForm, FilterGroup, TodoItems
├── organisms/     SiteHeader, TodoFilters, TodoList
├── skeletons/     Skeleton
├── templates/     Layout
└── theme.css
```

- **One folder per component.** The code, the stories, the styles and the tests sit together, so one path is the whole context for a change.
- **The folder name is the level.** [Atomic Design](atomic-design.html) gives each level a rule about what it may contain, so the path tells an agent which rule applies.
- **`theme.css` holds the tokens.** Colours and fonts come from [the theme](theme.html), never from a value typed into a component.

### The dependency rule

Imports point down. An organism may use molecules and atoms, a molecule may use atoms, and nothing under `ui/` imports from `state/` or `containers/`. That holds for types too: a component describes its own data and borrows nothing from the store. So one set of components works with any store.

## How the parts fit together

<img src="/assets/img/diagrams/ui-system-diagram.png" alt="Atoms feed molecules, molecules feed organisms, a skeleton stands in for an organism while it loads, and templates and the theme provider surround them. Accessibility and responsive design apply across all of them." width="725" height="518" />

Read it from left to right. [Atoms](atom.html) combine into [molecules](molecule.html), and molecules into [organisms](organism.html). A [skeleton](skeleton.html) takes an organism's place while its data loads. A [template](template.html) decides where organisms go on the page, and the theme reaches all of them. [Accessibility](accessibility.html) and [responsive design](rwd.html) are not levels. They are requirements on every level.

## What to load for a task

| Task | Files an agent needs | Read first |
| --- | --- | --- |
| Add a small control | One sibling atom, `theme.css` | [Atom](atom.html), [Props](props.html) |
| Combine controls | The atoms involved, one sibling molecule | [Molecule](molecule.html), [Events](events.html) |
| Build a section | The molecules, the data shape | [Organism](organism.html), [Skeleton](skeleton.html) |
| Change the page layout | `ui/templates/Layout` | [Template](template.html), [RWD](rwd.html) |
| Restyle or rebrand | `theme.css` | [Theme](theme.html) |

## Before you accept the result

1. No file under `ui/` imports the store or a container.
2. Each state in the request (default, loading, empty, error) has a [story](story.html).
3. You can reach and use every control with the keyboard alone.
4. The page does not scroll sideways at 320 pixels.
