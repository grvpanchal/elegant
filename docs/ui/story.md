---
title: Story
layout: doc
slug: story
reviewed: 2026-12-24
---
# Story

> - One component, one state, fixed inputs, no application around it
> - A component's list of stories is its specification, written as code
> - A state without a story can only be seen by using the app until it happens

## Key Insight

A story is a named export that renders one component in one state, from fixed inputs and with no application around it. `Empty`, `Loading` and `Error` are stories. "The todo list" is not.

Read the names in one story file and you have the list of states somebody decided to support. That makes the file useful in two directions. You can hand the names to an agent as the specification before any code exists, and you can open the same names afterwards to see what it built. No login, no seeded database and no lucky timing stand between you and the error state.

## Detailed Description

In the Elegant templates a story file sits beside its component: `TodoList.stories.js` next to `TodoList.component.jsx`. Storybook, a workshop that runs beside your app, finds the file by its name. It reads the title and the component from the default export and draws one entry for every other export. The `args` of a story are the [props](props.html) it passes.

The title repeats the atomic level, as in `Organisms/TodoList`, so the sidebar shows the same tree as the folders. With `tags: ['autodocs']` in `.storybook/preview.js`, the same stories also become a documentation page for the component.

### What a story may touch

A story imports its component and holds its own data. It does not fetch, and it does not render a [container](../server/container.html). The templates write stories for what is under `src/ui`, and none for containers or pages. The organism below the container takes the same data as props, so that is where the states get drawn.

A provider wrapped around a story deserves a question. The stories for `TodoItem` and `TodoList` have an `IconButton` inside, and still no story in the templates sets up a store. In the chota templates for React and Angular that atom asks for the theme through `atomicContext`, a context that belongs to the UI and says "light" until an app fills it. In Angular it is an `InjectionToken` with a default. If your story needs a store to render, change the component rather than the story.

### Find the states before you write the stories

Do not start from `Default` and invent variations of it. Start from the component, and list every value that changes what is on screen. This is the list for `TodoList` in the React Redux template:

| It reads | What the user sees | Story |
| --- | --- | --- |
| `todoItems` | Rows, or "Nothing to display here" | `Default`, `Empty` |
| `isContentLoading` | Three skeleton bars | `Loading` |
| `error` | An alert above the list | `Error` |
| `isActionLoading` | A locked text field while saving | None |
| `currentTodoItem.text` | The button says Save, not Add | None |

Four stories, six states. The two missing ones appear every time a user saves or edits a todo.

Looking at the stories that do exist pays off too. `Error` in this template shows "Unable to load contents" and, right under it, "Nothing to display here. Carry on." The unit test for the error never sees that, because its fixture still contains a todo.

### Args, decorators and play functions

Reach a state with the simplest tool that gets there:

- **Args** when a prop can produce it. This covers most states, and Storybook's Controls panel can then edit the values.
- **A decorator** when the component needs something around it, such as a fixed width or a provider. Put it on the story, on the file, or in `.storybook/preview.js` when every story needs it. In the React templates a story file that contains JSX must end in `.stories.jsx`, because Vite rejects JSX in a `.js` file.
- **A play function** when the state exists only after the user types or clicks. `AddTodoForm` keeps the typed text to itself, so no arg can show it being submitted.

### What a story proves, and what it does not

A story on its own fails nothing. Somebody has to look. The templates load Storybook's accessibility addon, which lists violations in a panel and stops there. `npm run build-storybook` compiles the story files and renders none of them, so a story that throws still builds.

To make stories fail a pull request, add Storybook's Vitest addon. It runs each story as a test in a real browser: the render is the first check, and a play function adds assertions. Set `parameters.a11y.test` to `'error'` and accessibility violations fail as well.

No template includes this addon yet. It needs a Storybook that is built with Vite, which rules out the Angular template as it stands. Do not reach for the older `@storybook/test-runner`: it does not work with Storybook 11.

### Which format to write

The templates use Storybook 10 and write CSF 3 (Component Story Format), where a story is a plain object. Five of the Vue atoms still use the older `Template.bind({})` form. Storybook 11, released in December 2026, documents CSF 4, where the same story is `meta.story({ args })`. The older formats still work, but one file cannot mix them. Choose one and write the choice down. Otherwise an agent may take the format from the current documentation and put it in a file that uses the old one.

### What an agent gets wrong here

Ask for a component "with stories" and the stories come last, written from the code that was just generated. They describe what the component does, bugs included. You get `Primary`, `Secondary` and `Large`, three views of the happy path, and no `Error`, because nothing in the task said the request could fail. Give the story names first and the order reverses: the component has to satisfy them.

## Code Examples

### Basic Example: Button stories across frameworks

The same two states of the [Button atom](atom.html), from four of the templates.

{::nomarkdown}<div class="code-tabs">{:/}

React
```js
// templates/chota-react-redux/src/ui/atoms/Button/Button.stories.js
import Button from "./Button.component";
export default { title: "Atoms/Button", component: Button };

export const Default = {
  args: {
    className: "button primary",
    children: "Sample Button",
  },
};

export const Loading = {
  args: {
    isLoading: true,
    className: "button primary",
    children: "Sample Button",
  },
};
```

Angular
```ts
// templates/chota-angular-ngrx/src/ui/atoms/Button/Button.stories.ts
import type { Meta, StoryObj } from '@storybook/angular';
import ButtonComponent from './Button.component';

type Story = StoryObj<ButtonComponent>;

export default {
  title: 'Atoms/Button',
  component: ButtonComponent,
} satisfies Meta<ButtonComponent>;

export const Default: Story = {
  args: {
    classes: 'button primary',
    isLoading: false,
  },
  render: (args) => ({
    props: args,
    template: `<app-button [classes]="classes" [isLoading]="isLoading">Button</app-button>`,
  }),
};

export const Loading: Story = {
  args: {
    isLoading: true,
    classes: 'button primary',
  },
  render: (args) => ({
    props: args,
    template: `<app-button [classes]="classes" [isLoading]="isLoading">Sample Button</app-button>`,
  }),
};
```

Vue
{% raw %}
```js
// templates/chota-vue-pinia/src/ui/atoms/Button/Button.stories.js
import { defineComponent } from 'vue'
import Button from "./Button.component.vue";

const Template = (args, { argTypes }) => defineComponent({
  components: { Button },
  setup: () => ({ args }),
  template: '<Button @onClick="args.onClick" :class="args.class" :isLoading="args.isLoading" > {{ args.label }} </Button>',
});
export default { title: "Atoms/Button", component: Button, };

export const Default = Template.bind({});
Default.args = {
  class: "button primary",
  label: "Sample Button",
  onClick: () => console.log('working on click'),
};

export const Loading = Template.bind({});
Loading.args = {
  isLoading: true,
  class: "button primary",
  label: "Sample Button",
};
```
{% endraw %}

Web Components
```js
// templates/chota-wc-saga/src/ui/atoms/Button/Button.stories.js
import { html } from 'lit';
import './app-button';

export default {
  title: 'Atoms/Button',
  render: (args) =>
    html`<app-button .classes="${args.classes}" .isLoading="${args.isLoading}" @onClick="${args.onClick}">${args.label}</app-button>`,
};

export const Default = {
  args: {
    classes: 'button primary',
    label: 'Sample Button',
    onClick: (e) => console.log('click', e.detail)
  },
};

export const Loading = {
  args: {
    isLoading: true,
    classes: 'button primary',
    label: 'Sample Button',
  },
};
```

{::nomarkdown}</div>{:/}

The states are identical, and only the rendering differs. In React the label is a prop called `children`, so args are enough. The other three pass the label between the tags, so they need a small template. Where a component takes only props, Angular and Vue need no template either: see their `TodoList` stories.

### Practical Example: the two stories TodoList is missing

`TodoList` receives one object of data, so each state is that object with a field changed.

```js
// templates/chota-react-redux/src/ui/organisms/TodoList/TodoList.stories.js
// ...
export default { title: "Organisms/TodoList", component: TodoList };
// ... events (empty functions), Default (three items), Empty and Loading

export const Error = {
  args: {
    todoData: {
      error: 'Unable to load contents',
      isContentLoading: false,
      todoItems: [],
      currentTodoItem: {
        id: '',
        text: '',
        completed: false
      }
    },
    events,
  },
};
```

These two complete the table above. They reuse the args of `Default`, so each one shows only what it changes:

```js
// To add at the end of the same file
export const Saving = {
  args: {
    ...Default.args,
    todoData: { ...Default.args.todoData, isActionLoading: true },
  },
};

export const Editing = {
  args: {
    ...Default.args,
    todoData: {
      ...Default.args.todoData,
      currentTodoItem: { id: 1, text: "mango", completed: false },
    },
  },
};
```

Open `Saving` and you learn something the tests do not say. The text field locks, but the checkboxes and the edit and delete buttons still respond. `TodoItems` hands `isDisabled` to each `TodoItem`, and `TodoItem` never reads it.

### Advanced Example: a play function for typed text

The submitted text lives inside `AddTodoForm`, so this story has to type it.

```js
// AddTodoForm.stories.js: the import goes at the top, the story at the end
import { expect, fn } from "storybook/test";

export const SubmitsTheText = {
  args: { ...Default.args, onTodoAdd: fn() },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole("textbox"), "Buy milk");
    await userEvent.click(canvas.getByRole("button", { name: "Add" }));
    await expect(args.onTodoAdd).toHaveBeenCalledWith("Buy milk");
    await expect(canvas.getByRole("textbox")).toHaveValue("");
  },
};
```

`fn()` records its calls, so the story can check what the component reported to its parent. The queries use roles, which means the story also breaks when the button loses its name.

## Context Engineering

A story file is context twice. An agent reads the existing ones to learn how a component is called, and you read the new ones to see what it made.

### What the agent needs to see

| Context | Why it earns its place |
| --- | --- |
| The component file | Its branches and flags are the list of states |
| `src/ui/organisms/TodoList/TodoList.stories.js` | Settles the format, the title and the shape of the fixtures |
| `src/state/todo/todo.initial.js` | The exact field names, so that no arg is invented |
| `.storybook/preview.js` | What every story already gets, such as `theme.css` |
| The story names you want | The only part that is not in the repository |

Order matters inside the file. If the agent reads your components through Storybook's own skills or MCP server, it normally gets the first three stories with their code and a short summary of the others ([best practices](https://storybook.js.org/docs/ai/best-practices)). Put the stories that best show normal use first, and write a one-line JSDoc comment above the rest.

**Leave out** the container, the reducer and the API client. Shown the container, an agent wraps the story in a `Provider` and builds a store to reach the error state, when one arg would do.

### A rule worth writing down

```markdown
## Stories (src/ui/**/<Name>.stories.*)
- One story per state. List the component's flags and branches first.
- An organism that loads data has Default, Empty, Loading and Error.
- Every arg is a prop the component declares. Callbacks are fn().
- No fetch and no container. A provider needs a comment saying why.
- Use args to reach a state. Use play only for typing and clicking.
- CSF 3 objects, as in TodoList.stories.js. One format per file.
- A new prop that changes the screen ships with its story.
```

### How to check the result

- **Components without a story.** In the React Redux template this prints one line, `src/ui/templates/Layout/`. In `chota-wc-saga` it prints two, because `TodoFilters` has none either:

  ```bash
  for d in src/ui/*/*/; do
    ls "$d" | grep -q '\.stories\.' || echo "$d"
  done
  ```

- **States without a story.** Compare the two lists. For `TodoList` the first has five fields and the second has four stories, and `isActionLoading` appears nowhere in the story file:

  ```bash
  cd src/ui/organisms/TodoList
  grep -ohE "todoData\.\w+" TodoList.component.jsx | sort -u
  grep -oE "^export const \w+" TodoList.stories.js
  ```

- **Isolation.** From the template root, `grep -rnE "containers/|fetch\(" src/ui --include='*.stories.*'` prints nothing in any template. Keep it that way.
- **By eye.** Open each new story and read every word on the screen. Then click everything once with the browser console open.

## Common Mistakes

### 1. One story, and it is the happy one
**Mistake:** The file exists, so the component counts as covered.

```js
// ❌ BAD
// templates/chota-react-redux/src/ui/atoms/TodoItem/TodoItem.stories.js
// ...
export const Default = {
  args: {
    text: 'Sample Todo',
  },
};
```

```js
// ✅ GOOD: the other value of `completed`, and text that has to wrap
export const Completed = {
  args: { id: 1, text: "Sample Todo", completed: true },
};

export const LongText = {
  args: {
    id: 2,
    text: "Ask the landlord about the kitchen tap, the broken window and the invoice from last March",
  },
};
```

**Why it matters:** In the React Redux template, 9 of the 15 story files hold exactly one story. A check for missing files passes all of them. An agent that copies one of those files copies the gap with it.

### 2. An arg the component never reads
**Mistake:** Passing a plausible prop name. The component ignores it, and the story still looks right.

```js
// ❌ BAD: FilterGroup calls onFilterClick, not onClick
// templates/chota-react-redux/src/ui/molecules/FilterGroup/FilterGroup.stories.js
// ...
export const Default = {
  args: {
    // ... filterItems
    onClick: (e) => { e.preventDefault(); console.log('asdasd') },
  },
};
```

```js
// ✅ GOOD: the real name, and a function that records its calls
import { fn } from "storybook/test";

export const Default = {
  args: {
    filterItems: [{ id: "1", label: "All", selected: true }],
    onFilterClick: fn(),
  },
};
```

**Why it matters:** Click a filter in the first story and the console reports `onFilterClick is not a function`. A screenshot cannot show it. In a TypeScript project, type the story as `StoryObj<typeof FilterGroup>` and the wrong name becomes a type error.

### 3. A story that needs the application
**Mistake:** Rendering the connected version, because that is the one the screen uses.

```jsx
// ❌ BAD: to show an error, you now have to make a request fail
export const Default = {
  render: () => (
    <Provider store={store}>
      <TodoListContainer />
    </Provider>
  ),
};
```

```js
// ✅ GOOD: the state is a value you write down
export const Error = {
  args: {
    todoData: { ...Default.args.todoData, todoItems: [], error: "Unable to load contents" },
    events,
  },
};
```

**Why it matters:** The first story shows whatever the store holds today. A change to a reducer alters the picture, and a slow API turns it into a different state. What the container selects and dispatches is worth testing, but in the container's own test.

### 4. Every variant in one story
**Mistake:** A gallery that shows the whole range at once.

```jsx
// ❌ BAD: one name for four states
export const AllButtons = {
  render: () => (
    <>
      <Button className="button primary">Save</Button>
      <Button className="button primary" isLoading>Save</Button>
      <Button className="button outline">Cancel</Button>
      <Button className="button outline" disabled>Cancel</Button>
    </>
  ),
};
```

```js
// ✅ GOOD: each state has a name, a URL and its own result
export const Primary = { args: { className: "button primary", children: "Save" } };
export const Loading = { args: { ...Primary.args, isLoading: true } };
export const Outline = { args: { className: "button outline", children: "Cancel" } };
export const Disabled = { args: { ...Outline.args, disabled: true } };
```

**Why it matters:** When the gallery fails a check, the report says `AllButtons` and you start looking. An agent that reads it as an example cannot tell which line answers its question.

## Quick Quiz

{% include quiz.html id="story-1"
   question="<code>TodoList</code> reads <code>isActionLoading</code>, and no story sets it. What do you know?"
   options="A|The flag is dead code and can be removed;;B|A state that users reach has no story to look at;;C|The default export needs an argTypes entry for the flag"
   correct="B"
   explanation="The component draws something different while the flag is true. Without a story you can only see it by saving a todo over a slow connection." %}

{% include quiz.html id="story-2"
   question="An agent will build a <code>UserList</code> organism. Which line in the task makes the result easiest to check?"
   options="A|Cover all edge cases in Storybook, following best practices;;B|Match the style of the container that will render it;;C|Stories: Default, Empty, Loading, Error, Saving;;D|Use a play function in every story"
   correct="C"
   explanation="Five names are five things that must exist and that you can open one by one. &quot;All edge cases&quot; leaves the agent to decide which states count, and the ones it forgets are the ones you never hear about." %}

{% include quiz.html id="story-3"
   question="Which of these states needs a play function?"
   options="A|The message shown after a user submits a form with a blank name;;B|A list with no items in it;;C|A button whose <code>isLoading</code> prop is true;;D|An alert that receives its text and its variant from the parent component"
   correct="A"
   explanation="The typed value and the submit happen inside the form, so no prop can produce that state. The others are args. A play function there would only be a slower way to set a value." %}

{% include quiz.html id="story-4"
   question="A molecule's story renders only after the agent adds a store provider to it. What do you do first?"
   options="A|Move the provider to <code>preview.js</code> so that every story has it;;B|Delete the story, because molecules do not need one;;C|Replace the molecule with its container in the story;;D|Find which import below it reads the store"
   correct="D"
   explanation="The provider hides a dependency that a molecule should not have. Once you know where it comes from, you can remove it, or have the component ask a UI context that has a default." %}

{% include quiz.html id="story-5"
   question="A generated story passes <code>onSelect</code>, but the component calls <code>onFilterClick</code>. Which check finds it?"
   options="A|A screenshot comparison against the previous version of the component;;B|Clicking the filter, by hand or in a play function;;C|A successful build-storybook;;D|The accessibility panel"
   correct="B"
   explanation="The wrong name changes nothing until the callback is needed. Asserting on <code>args.onFilterClick</code> in a play function catches it on every run." %}

## References

- [How to write stories](https://storybook.js.org/docs/writing-stories), Storybook documentation
- [Component Story Format](https://storybook.js.org/docs/writing-stories/csf), Storybook documentation: CSF 4 and the status of the older formats
- [Interaction tests](https://storybook.js.org/docs/writing-tests/interaction-testing), Storybook documentation: play functions, `fn` and `expect`
- [Vitest addon](https://storybook.js.org/docs/writing-tests/integrations/vitest-addon), Storybook documentation: running every story as a test
- [Storybook 11](https://storybook.js.org/blog/storybook-11/), Michael Shilman, December 2026: agents write stories, run them and offer them for review
- [Best practices for using Storybook with AI](https://storybook.js.org/docs/ai/best-practices), Storybook documentation: what an agent reads from a story file
- [Skeleton](skeleton.html): what the `Loading` story should show
- [Component](component.html): the boundary a story draws around
