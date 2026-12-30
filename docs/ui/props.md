---
title: Props
layout: doc
slug: props
reviewed: 2026-12-24
---
# Props

> - A typed list of what goes in: values to draw, callbacks to call
> - Narrower at each level: a slice of data for an organism, two values for an atom
> - The part of a component to write yourself before an agent writes the rest

## Key Insight

Props are the values and callbacks a component accepts from its parent, written as a list that both sides have to agree on. Each line gives a name, a type and whether it may be left out. With that list, one agent can write the component and another can write the caller, and neither has to read the other's code.

The list only holds if something checks it. A `.jsx` file accepts any prop, and React 19 ignores `propTypes`. A misspelt prop raises no error there: the value is passed, and nothing changes on screen.

## Detailed Description

A prop is an argument. The parent supplies it, the child reads it, and the child never changes it. [Events](events.html) carry the answer back. The design work is deciding which arguments to have, and what will check them.

### Where props sit

In the templates, props start in a [container](../server/container.html) and get narrower on the way down:

- An **organism** takes its data and its callbacks as two objects. `TodoList` gets `todoData` and `events`.
- A **molecule** takes one part of that. `TodoItems` gets `todos` and the callbacks for a row.
- An **atom** takes what it draws. In `stencil-wc-saga`, `TodoItem` gets `text` and `completed`.

In the typed templates `todoData` is a `TodoListData`, a type that lives next to the organism and lists what it draws. The organism never imports the type of the slice, nor the store. `TodoItem` never hears of `isActionLoading` or `currentTodoItem`, so the slice can change without touching it.

### What to pass, and what to keep out

Pass **values** the component draws, **callbacks** for what a user can do, and **content** (children or slots) when the caller should choose the markup. A list that fills up with `showIcon`, `footerText` and `headerAlign` is describing a layout. Content replaces all three.

Keep these out:

- **The store or `dispatch`.** The child could then trigger any action in the application, and its prop list no longer tells you which.
- **A raw API object.** The backend's field names become part of your interface, and a rename there breaks a component here. Map it in the [API](../server/api.html) layer first.
- **A state setter.** With `setTodos`, the child works out the next state. With `onDelete(id)`, the owner does.

When a value passes through three components that never read it, place a container nearer to the reader, or pass the finished element as children. React context suits the few values that many components read. The `chota-react-*` templates use it for the theme, which `IconButton` reads from `atomicContext`. The app fills it, and without an app it says "light".

At a server/client boundary the list gets shorter again. Values must be serialisable, and an ordinary function cannot cross. See [SSR](../server/ssr.html).

### One look, one prop

Three booleans describe eight combinations. With `isSolid`, `isOutline` and `isClear`, most of the eight mean nothing, and the component has to pick a winner. A union lists only the looks that exist: `ButtonVariant` in `stencil-wc-saga` is `'solid' | 'outline' | 'clear'`. Keep a boolean for an independent fact, such as `completed` or `isLoading`.

### Required, optional and defaults

A default says that the caller may stay silent. That is right for a `Loader` without a `size`, which draws at 48px. It is wrong where silence is a bug. In `chota-angular-ngrx`, `TodoList` defaults `events` to empty functions, so a container that forgets the binding still compiles, renders and ignores every click. `@Input({ required: true })` turns that into a build error.

In React 19 a default is a default parameter, because `defaultProps` on a function component is ignored. A default parameter fills in for `undefined` only. The older `width || "5px"` also replaces `0` and an empty string.

### Read-only stops at the first level

In development React freezes the props object, so `props.text = "x"` throws. It does not freeze what a prop points to. `todo.text = "x"` raises no error and changes the parent's data. A child that needs a change calls a callback. A child that needs a draft, as `AddTodoForm` does while you type, keeps it in local [state](../state/state.html) and hands back the result.

### A property is not an attribute

In a custom element an attribute is a string in the markup, and a property holds any value. The `haunted` components in `chota-wc-saga` read properties. They see an attribute only if they list it in `observedAttributes`, and none of them does. So `<app-loader size="24px">` draws at the default 48px, and `.size=${"24px"}` works. [Attributes](attributes.html) covers the pair.

### What an agent gets wrong here

The component and its call site are two files, often written in two sessions, and each looks right alone. The defects are mismatches between them. One side says `loading` and the other says `isLoading`. A parent passes a prop that the child never reads. And when a new case appears, you get another optional boolean, because that is the smallest change that breaks no existing caller.

## Code Examples

### Basic Example: TodoItem's contract across frameworks

One row of a list: a few values to draw and three things that can happen. The bodies are left out, because this is all a caller needs.

{::nomarkdown}<div class="code-tabs">{:/}

React
```jsx
// templates/chota-react-redux/src/ui/atoms/TodoItem/TodoItem.component.jsx
// ...
const TodoItem = ({
  onToggleClick,
  completed,
  text,
  id,
  onEditClick,
  onDeleteClick,
}) => (
  // ...
);

TodoItem.propTypes = propTypes;
```

```js
// templates/chota-react-redux/src/ui/atoms/TodoItem/TodoItem.type.js
// ...
export const propTypes = {
  onToggleClick: PropTypes.func.isRequired,
  completed: PropTypes.bool.isRequired,
  text: PropTypes.string.isRequired,
  theme: PropTypes.string,
};
```

Angular
```ts
// templates/chota-angular-ngrx/src/ui/atoms/TodoItem/TodoItem.component.ts
// ...
export default class TodoItemComponent {
  @Input() id: number | null = null;
  @Input() text = '';
  @Input() completed = false;
  @Input() isDisabled = false;
  // ...
  @Output() onToggleClick = new EventEmitter<any>();
  @Output() onEditClick = new EventEmitter<any>();
  @Output() onDeleteClick = new EventEmitter<any>();
}
```

Vue
```vue
<!-- templates/chota-vue-pinia/src/ui/atoms/TodoItem/TodoItem.component.vue -->
<!-- ... -->
<script>
export default defineComponent({
  components: { Input, IconButton },
  props: [
    'onToggleClick',
    'completed',
    'text',
    'id',
    'onEditClick',
    'onDeleteClick',
  ],
  // ...
})
</script>
```

Web Components
```js
// templates/chota-wc-saga/src/ui/atoms/TodoItem/TodoItem.component.js
// ...
function TodoItem({
  onToggleClick,
  completed,
  text,
  id,
  onEditClick,
  onDeleteClick,
}) { 
  // ...
}
```

Stencil
```tsx
// templates/stencil-wc-saga/src/ui/atoms/TodoItem/TodoItem.component.tsx
// ...
export class AppTodoItem {
  @Prop() text = '';
  @Prop() completed = false;
  // ...
  @Event({ bubbles: false, composed: false }) toggleClick: EventEmitter<void>;
  @Event({ bubbles: false, composed: false }) editClick: EventEmitter<void>;
  @Event({ bubbles: false, composed: false }) deleteClick: EventEmitter<void>;
  // ...
}
```

{::nomarkdown}</div>{:/}

They look alike and promise different things:

- **React** gives names only. Compare its two files: the type file lists a `theme` the component never reads, and leaves out `id` and two callbacks. React 19 does not run `propTypes`, so the mismatch has no symptom.
- **Vue**'s array form is also names only. The object form, `completed: { type: Boolean, required: true }`, warns in development.
- **Angular** checks names and types when it compiles a template. `EventEmitter<any>` gives part of that away.
- **Web components** built from a function give names only, like React.
- **Stencil** writes every `@Prop()` into `src/components.d.ts`, so each call site is type-checked.

### Practical Example: A prop that stops halfway

`isDisabled` should lock each row while a request is running.

```jsx
// templates/chota-react-redux/src/ui/molecules/TodoItems/TodoItems.component.jsx
// ...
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
  ) : (
    // ...
  );
};
```

`TodoList` passes it and `TodoItems` passes it on. `TodoItem`, as the first example shows, does not take it. The checkbox and both buttons stay live, and no tool complains.

Angular gets one step further and has the same bug. `TodoItem` declares `isDisabled`, so the template compiles, and a test confirms that the value arrives. The markup still never uses it. A type check proves that two files agree on a name. Only a check on the output proves that the prop does anything.

### Advanced Example: The prop list as the brief

Write this file yourself, then hand over the body.

```tsx
// TodoItem.type.ts
export interface TodoItemProps {
  text: string;
  /** Checks the box and strikes the text through. */
  completed: boolean;
  /** A request is running: the checkbox and both buttons are disabled. */
  isDisabled?: boolean;
  onToggleClick: () => void;
  onEditClick: () => void;
  onDeleteClick: () => void;
}
```

```tsx
// TodoItem.test.tsx
it("disables every control while a request is running", () => {
  render(<TodoItem {...props} isDisabled />);
  const controls = [screen.getByRole("checkbox"), ...screen.getAllByRole("button")];
  controls.forEach((control) => expect(control).toBeDisabled());
});
```

The types say what is allowed. The comments say what each prop does on screen, which no type can express and an agent would otherwise invent. Each comment can also name a test.

## Context Engineering

A prop list is the cheapest accurate description of a component. Give an agent the lists of the components it will call, and it does not need their bodies.

### What the agent needs to see

| Context | Why it earns its place |
| --- | --- |
| `src/components.d.ts` in `stencil-wc-saga` | Every component's props in one generated file, with defaults and no bodies |
| `TodoList.type.ts` next to the organism, in the same template | The data, and five callbacks with what each one receives |
| `TodoItem.type.ts` next to the atom, also there | The real field names of a `Todo`, so none are guessed |
| The parent that will render it | Which values are at hand, and what it already calls them |
| [`ui-props`](/skills/ui-props/SKILL.md) skill | What may and may not appear in the list |

**Leave out** the bodies of child components and any sample API response. Paste a response in and its field names become prop names, so `created_at` ends up in an atom. In a `.jsx` project there is no generated file to share. Copy the destructured first line of each component instead.

### A rule worth writing down

```markdown
## Props (src/ui)
- Write the prop types first. Comment what each prop changes on screen.
- Every prop passed is declared. Every prop declared is read.
- Values, callbacks and children only. No store, dispatch, setter or raw API object.
- One look is one `variant` union. Booleans are for independent facts.
- Defaults are default parameters. No `defaultProps`, `propTypes` or `||` fallback.
- No default for a prop the component cannot work without. Make it required.
- Never assign to a prop or to a field inside one. Call the callback.
```

### How to check the result

- **Names and types.** `npx tsc --noEmit` prints nothing in `stencil-wc-saga` and takes about a second. Rename one `isLoading` to `loading` in `TodoList.component.tsx` and it fails with `Property 'loading' does not exist` and `Did you mean 'isLoading'?`. Build first if you changed a `@Prop()`, because the build writes those types. For `.jsx`, JSDoc types, `@types/react` and `tsc --allowJs --checkJs` catch the same mistake.
- **Output.** Render the component with the prop on, then off, and compare the markup. For `isDisabled` on `TodoItems` in `chota-react-redux` the two are identical, which is the bug above.
- **Unchecked contracts.** This prints three lines in `chota-react-redux`. Each is a contract that React 19 no longer reads:

  ```bash
  grep -rnE "\.(propTypes|defaultProps) *=" src --include='*.jsx'
  ```

- **Width.** The widest component in `stencil-wc-saga` takes six props. At ten, look for a second component, or for content to pass instead.

## Common Mistakes

### 1. A contract that nothing reads
**Mistake:** Describing props the way React did before version 19, because the neighbouring files still do.

```jsx
// ❌ BAD: React 19 renders <span class="badge undefined"></span>, with no warning
const Badge = ({ label, tone }) => <span className={`badge ${tone}`}>{label}</span>;
Badge.propTypes = { label: PropTypes.string.isRequired };
Badge.defaultProps = { tone: "info" };

<Badge text="New" />;
```

```tsx
// ✅ GOOD: the same call is a compile error, and the default works
interface BadgeProps {
  label: string;
  tone?: "info" | "danger";
}

const Badge = ({ label, tone = "info" }: BadgeProps) => (
  <span className={`badge ${tone}`}>{label}</span>
);
```

**Why it matters:** The bad version looks more careful than plain JavaScript, so it passes review. It documents a rule and enforces nothing.

### 2. One more boolean
**Mistake:** Adding a flag for each new look.

```jsx
// ❌ BAD: which one wins?
<Button isPrimary isOutline isDanger={hasError}>Delete</Button>
```

```tsx
// ✅ GOOD: one question, one answer. isLoading is a separate fact.
interface ButtonProps {
  variant?: "primary" | "outline" | "danger";
  isLoading?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}
```

**Why it matters:** Each flag doubles the combinations to draw and test. An agent sees the flags already there and adds the next one. It extends a union just as readily.

### 3. Passing whatever is at hand
**Mistake:** Spreading the record and adding `dispatch`, so that the child has everything it might need.

```jsx
// ❌ BAD: the call site no longer says what the row uses
<TodoItem {...todo} dispatch={dispatch} />
```

```jsx
// ✅ GOOD: two values and one event
<TodoItem
  text={todo.text}
  completed={todo.completed}
  onDeleteClick={() => onDeleteClick(todo.id)}
/>
```

**Why it matters:** TypeScript does not report extra fields in a spread, so new backend fields arrive in the atom unannounced. The `{...todo}` in `TodoItems` above is a mild case. Spreading the rest onto a native element, as the `Button` [atom](atom.html) does, is different: there the element's own attributes are the contract.

### 4. Editing the object behind the prop
**Mistake:** Treating a value as yours because it arrived as an argument.

```jsx
// ❌ BAD: sorts the parent's array in place
const TodoItems = ({ todos }) => (
  <ul>{todos.sort(byText).map((todo) => <TodoItem key={todo.id} text={todo.text} />)}</ul>
);
```

```jsx
// ✅ GOOD: a new array, and the parent keeps its own order
const TodoItems = ({ todos }) => (
  <ul>{todos.toSorted(byText).map((todo) => <TodoItem key={todo.id} text={todo.text} />)}</ul>
);
```

**Why it matters:** `sort`, `push` and `splice` change the array the parent still holds. React's freeze does not reach inside a prop, so the first symptom appears in another component.

## Quick Quiz

{% include quiz.html id="props-1"
   question="A parent passes <code>isDisabled</code> to a React 19 component in a <code>.jsx</code> file. The controls stay clickable and the console is clean. What do you check first?"
   options="A|Whether the parent re-rendered after the request started;;B|Whether the child reads <code>isDisabled</code>;;C|Whether <code>isDisabled</code> is listed in <code>propTypes</code>;;D|Whether the prop needs a default"
   correct="B"
   explanation="JSX accepts any prop, so a prop the child never reads disappears without an error. Adding it to propTypes changes nothing, because React 19 does not run them." %}

{% include quiz.html id="props-2"
   question="An agent must build a page from ten existing components. Which context lets it call them correctly at the lowest cost?"
   options="A|The source of all ten components;;B|Screenshots of the ten stories;;C|A sample response from the API that feeds the page;;D|The prop types of the ten components"
   correct="D"
   explanation="A caller needs names, types and which props are required. The bodies add length without changing the call, and an API sample invites its field names into the interface." %}

{% include quiz.html id="props-3"
   question="An agent writes the TypeScript types for an organism and defaults <code>events</code> to an object of empty functions. What does that hide?"
   options="A|A container that forgot to pass <code>events</code>;;B|A callback that receives the wrong type of argument;;C|A component that renders too often"
   correct="A"
   explanation="With the default, a forgotten binding compiles, renders and ignores every click. Make the prop required and the compiler points at the container. A wrong argument type is still reported either way." %}

{% include quiz.html id="props-4"
   question="<code>Button</code> has <code>isPrimary</code> and <code>isOutline</code>. The next task needs a danger look. Which instruction do you give?"
   options="A|Add <code>isDanger</code> and let it win over the other two;;B|Create a <code>DangerButton</code> with the same behaviour;;C|Replace the look flags with one <code>variant</code> union, then add danger to it;;D|Pass the colour in as a string"
   correct="C"
   explanation="A look is one question with one answer. A third flag allows eight combinations, a second component copies the behaviour, and a colour string bypasses the theme." %}

{% include quiz.html id="props-5"
   question="Which change to a prop goes unnoticed at the line where it happens, even in React's development build?"
   options="A|<code>props.todo = null</code>;;B|<code>todo.text = &quot;Done&quot;</code>;;C|Both throw the same error"
   correct="B"
   explanation="React freezes the props object, so assigning to props.todo throws in a module. The object that todo points to is not frozen by React, so the edit succeeds and changes the parent's data." %}

## References

- [Passing Props to a Component](https://react.dev/learn/passing-props-to-a-component), React documentation
- [React 19 Upgrade Guide](https://react.dev/blog/2024/04/25/react-19-upgrade-guide#removed-proptypes-and-defaultprops), April 2024: `propTypes` ignored, `defaultProps` removed for functions
- [Props](https://vuejs.org/guide/components/props.html), Vue documentation: the object form, validation and one-way data flow
- [Accepting data with input properties](https://angular.dev/guide/components/inputs), Angular documentation: required inputs
- [Configuration Collapse](https://nathanacurtis.substack.com/p/configuration-collapse), Nathan Curtis, February 2026: dropping layout and visibility props in favour of composition
- [Designing Design Systems](https://tkdodo.eu/blog/designing-design-systems), Dominik Dorfmeister, December 2025: "Have props, but not too many. Avoid booleans."
- [Events](events.html): the way back up, and how each framework spells a callback
- [Component](component.html): the boundary this list belongs to
