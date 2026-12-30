---
title: Component
layout: doc
slug: component
reviewed: 2026-12-24
---
# Component

> - A public contract in front: props in, events out
> - Private insides behind it: markup, styles, local state
> - The unit you hand to an agent, review on its own and replace

## Key Insight

A component is a named piece of UI with a public contract, props in and events out, and private markup, styles and state behind it. Callers may rely on the contract and on nothing else, so the insides can change without telling anyone.

That split is what makes a component the right size to delegate. Ask an agent for a screen and you get one block to accept or refuse. Ask for a component and write its contract first, and you can test the result alone, reject it alone, and swap its insides next year without opening a single caller.

## Detailed Description

### The contract and the insides

The two halves of a component follow different rules.

- **The contract** is its name, its [props](props.html), its slots or children, and the [events](events.html) it sends. A change here is a change to every caller.
- **The insides** are its markup, class names, styles, local state and the components it draws with. A change here should be nobody else's business.

`Alert` in the `chota-*` templates shows the difference in size. Its contract is four names: `variant`, `show`, `message` and `onCloseClick`. Behind them sit a 50-line file and a stylesheet: an icon, a close button, some CSS and a boolean called `showAlert`. The `TodoList` organism draws an `Alert` by writing one tag and never needs to open the file.

Each component lives in `src/ui/<level>/<Name>/`. Other files import `<Name>.component.*`, which is the front door. The stylesheet, story and test beside it belong to the component. Which level it sits at, and so what it may import, is the subject of [Atomic Design](atomic-design.html). Its data comes from a [container](../server/container.html).

### How private the insides really are

A caller does not reach local state by accident in any framework. Styles are easier to reach.

- **The `chota-react-*` templates.** `Alert.style.css` is an ordinary stylesheet kept beside the component. Its `.alert` rule applies to the whole page, and only convention keeps other files away from it.
- **Vue and Angular.** `<style scoped>` and Angular's default encapsulation mark each selector, so a rule stops at the component's own elements.
- **Lit and Stencil.** The markup sits in a shadow root, which selectors from outside do not reach.

Keeping a stylesheet in the same folder does not make it private. In a React project treat another component's class names as private anyway, or enforce it with CSS Modules, which rename your classes. The `@scope` rule helps the other way round: it keeps your own rules inside your component.

### Give every value one owner

Before any code exists, decide who owns each value the component uses:

- **The caller owns it.** It arrives as a prop, and the component asks for a change with an event. Choose this when anything outside reads the value.
- **The component owns it.** It is local state. `AddTodoForm` keeps the half-typed text this way, because nobody else needs it until it is submitted.
- **Nobody owns it.** It is worked out while drawing. `TodoList` shows "Save" or "Add" by looking at the todo being edited, so there is no label to store.

Look for a value with two owners when you review. It draws correctly the first time and drifts later. The first example below contains one.

### When to split, and when not to

Split when you can point at one of these:

- A part has state that nothing else reads.
- A part has a loading, empty or error state you want to see alone, in a [story](story.html) of its own.
- A second caller exists today.
- One part fetches or decides, and another part draws.

A line count is not on the list. Before splitting, write down what would cross the new boundary. If the child needs nearly every prop and callback of its parent, you gain a contract to maintain and separate nothing. `TodoList` keeps its three loading `Skeleton` rows inline, because a `TodoListLoading` component would have one caller and no state.

Joining can be wrong too. Two components that look alike but change for different reasons should stay two.

### What an agent gets wrong here

It answers at the size of the question. "Build the settings screen" names one thing, so one component comes back that fetches, holds the form and draws all of it. Nothing in the request said where the parts were.

It also changes the contract while working on the insides. Asked to tidy the close button, it renames `onCloseClick` to `onClose` and updates the callers it can see. In the JavaScript templates, a caller it missed goes on passing `onCloseClick`. React ignores a prop that no code reads, so there is no error, and closing the alert no longer tells anyone.

## Code Examples

### Basic Example: Alert component across frameworks

The same `Alert` from four templates, trimmed where marked. `iconSrc` comes from each template's `utils/icons` and returns an image URL for an icon name.

{::nomarkdown}<div class="code-tabs">{:/}

React
```jsx
// templates/chota-react-redux/src/ui/atoms/Alert/Alert.component.jsx
// ...imports
export default function Alert({ variant, show, message, onCloseClick }) {
  const [showAlert, setShowAlert] = useState(show);

  const handleClose = (e) => {
    setShowAlert(false);
    if (onCloseClick) {
      onCloseClick(e);
    }
  };

  useEffect(() => {
    setShowAlert(show);
  }, [show]);

  return showAlert ? (
    <div
      className={`bg-${
        variant === "error" ? "error" : "primary"
      } text-white alert`}
    >
      <div className="message">
        <Image
          src={iconSrc(variant === "error" ? "alert-triangle" : "info", 24, "ffffff")}
          alt={variant}
        />
        <span>{message}</span>
      </div>
      <div>
        <IconButton
          variant="clear"
          alt="close"
          // ...color, icon and test props
          onClick={handleClose}
        />
      </div>
    </div>
  ) : null;
}
```

Angular
```ts
// templates/chota-angular-ngrx/src/ui/atoms/Alert/Alert.component.ts
// ...imports
@Component({
  selector: 'app-alert',
  standalone: true,
  imports: [ImageComponent, IconButtonComponent],
  templateUrl: './Alert.component.html',
  styleUrls: ['./Alert.style.css'],
})
export default class AlertComponent implements OnChanges {
  @Input() show = false;
  showAlert = false;

  @Input() variant?: string;

  // ...classes and src getters, worked out from variant

  @Input() message = 'Alert';

  @Output() onCloseClick = new EventEmitter<Event>();

  ngOnChanges(changes: SimpleChanges) {
    if (changes['show']) {
      this.showAlert = changes['show'].currentValue;
    }
  }

  handleClose(e: Event) {
    this.showAlert = false;
    this.onCloseClick.emit(e);
  }
}
```

Vue
{% raw %}
```vue
<!-- templates/chota-vue-pinia/src/ui/atoms/Alert/Alert.component.vue -->
<template>
  <div v-if="showAlert" :class="getVariantClass()">
    <div class="message">
      <!-- ...icon -->
      <span>{{ message }}</span>
    </div>
    <div>
      <IconButton variant="clear" alt="close" color="ffffff" iconName="x" size="16" @onClick="handleClose" />
    </div>
  </div>
</template>

<script>
// ...imports
export default defineComponent({
  components: { Image, IconButton },
  props: ['show', 'message', 'variant', 'onCloseClick'],
  // ...data() starts showAlert at true, a watcher copies each later change of show into it
  methods: {
    handleClose(e) {
      this.showAlert = false;
      if (this.onCloseClick) {
        this.onCloseClick(e);
      }
    },
    // ...helpers for the icon and the variant class
  }
});
</script>

<style scoped src="./Alert.style.css"></style>
```
{% endraw %}

Web Components
```js
// templates/chota-wc-saga/src/ui/atoms/Alert/Alert.component.js
// ...imports
export default function Alert({ variant, show, message }) {
  useComputedStyles(this, [style]);

  const [showAlert, setShowAlert] = useState(show);

  const handleClose = (e) => {
    setShowAlert(false);
    emit(this, "onCloseClick", e);
  };

  useEffect(() => {
    setShowAlert(show);
  }, [show]);

  return showAlert ? html`
    <div
      class=${`bg-${
        variant === "error" ? "error" : "primary"
      } text-white alert`}
    >
      <div class="message">
        <!-- ...icon -->
        <span>${message}</span>
      </div>
      <div>
        <app-icon-button
          .variant=${'clear'}
          alt="close"
          .color=${'ffffff'}
          .iconName=${'x'}
          .size=${'16'}
          @onClick=${handleClose}
        ></app-icon-button>
      </div>
    </div>
  ` : null;
}
```

{::nomarkdown}</div>{:/}

The contract is the parameter list in React (plus, in the web component, the `onCloseClick` event it emits), the `@Input()` and `@Output()` members in Angular, and `props` in Vue. The rest is private.

Now look at `showAlert`. It is a private copy of `show`, so "is the alert open?" has two answers, and each version carries code to keep them in step: an effect, `ngOnChanges` or a watcher. That code runs only when `show` changes. Press close while `show` stays `true`, let a second error arrive, and nothing is drawn. A caller that passes `show` therefore has to listen for `onCloseClick` and clear its own value.

### Practical Example: the same contract, new insides

`stencil-wc-saga` draws with Ionic instead of chota. Its `Alert` is a toast that Ionic moves to the end of `<body>`. There is no icon button, no `.alert` class and no `showAlert`.

```tsx
// templates/stencil-wc-saga/src/ui/atoms/Alert/Alert.component.tsx
// ...imports and the @Component decorator
export class AppAlert {
  @Prop() variant: AlertVariant = 'info';
  @Prop() show = false;
  @Prop() message = '';

  @Event({ bubbles: false, composed: false }) closeClick: EventEmitter<void>;

  private toast?: HTMLIonToastElement;

  // An open toast is in <body>, so it would outlive this element.
  disconnectedCallback() {
    this.toast?.dismiss();
  }

  render() {
    const isError = this.variant === 'error';
    return (
      <ion-toast
        ref={(el) => (this.toast = el ?? this.toast)}
        isOpen={this.show}
        message={this.message}
        // ...colour, icon and close button
        onDidDismiss={(e) => e.detail.role === 'cancel' && this.closeClick.emit()}
      ></ion-toast>
    );
  }
}
```

The two calls, from `TodoList` in each template:

```jsx
// React
<Alert variant={"error"} show={!!todoData.error} message={todoData.error} />

// Stencil
<app-alert variant="error" show={!!todoData.error} message={todoData.error}></app-alert>
```

The insides share nothing and the calls match prop for prop. Even the event is heard the same way, since Stencil's JSX turns `closeClick` into `onCloseClick`. This works because the contract describes the message, never the thing that draws it. A prop named after the library, such as `toastPosition`, would have ended that.

## Context Engineering

A contract is a summary of the code behind it: `Alert` takes 50 lines to write and one to call. Give an agent the full code of the component it is changing, and only the contracts of the components around it.

### What the agent needs to see

| Context | Why it earns its place |
| --- | --- |
| The call you want, written as one tag | Fixes the names and events before any code exists |
| `src/ui/atoms/Alert/` | A finished component: contract, private state, a story per look, a test |
| `src/ui/organisms/TodoList/TodoList.component.jsx`, when `Alert` changes | The caller shows which part of the contract is in use |
| `Alert.stories.js`, when `Alert` is only used | Correct calls, without the code behind them |
| [`ui-component`](/skills/ui-component/SKILL.md) skill | The rules for contract, ownership and splitting |

**Leave out** the bodies and stylesheets of components it only calls. An agent that has read `Button.style.css` can restyle `.loading-button` from another folder, and in the `chota-react-*` templates that works. The next change to `Button` can then break that component.

### A rule worth writing down

```markdown
## Components (src/ui)
- Write the contract first, as one example call. Then write the body.
- Do not add, rename or remove a prop or event without listing every caller.
- Every value has one owner: the caller, the component, or neither (derived).
- Do not copy a prop into state. If a draft needs it, test a later prop change.
- Style only your own markup. Never use another component's class names.
- Define components at the top level of a file, never inside another component.
- Test what is drawn and what is emitted. Never read private state.
```

### How to check the result

- **The contract held.** After work on the insides, `git diff --name-only` lists one component folder. A caller in that list means the contract moved, so review every other caller too.
- **The callers.** Run this before you agree to a contract change. In `chota-react-redux` it prints one file, `src/ui/organisms/TodoList/TodoList.component.jsx`:

  ```bash
  grep -rl "<Alert" src --include='*.jsx' --exclude='*.test.jsx'
  ```

- **Borrowed styles.** This prints nothing in any of the templates. A line means one component imports another's stylesheet:

  ```bash
  grep -rnE "['\"]\.\./[^'\"]*\.style" src
  ```

- **The insides stayed private.** Rename a private variable and run the component's own tests. In `stencil-wc-saga`, `npx vitest run src/ui/atoms/Alert` passes 4 of 4, and still does after `toast` is renamed. A failure means a test was reading the insides.

## Common Mistakes

### 1. One component for the whole screen
**Mistake:** Accepting the single file that comes back when the request named a screen.

```jsx
// ❌ BAD: request, filter, form and list can only be reviewed together
const TodoScreen = () => {
  const [todos, setTodos] = useState([]);
  const [draft, setDraft] = useState("");
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    fetch("/api/todos").then((res) => res.json()).then(setTodos);
  }, []);

  return <main>{/* form, filters, list, empty and error states */}</main>;
};
```

```jsx
// ✅ GOOD: every part has a contract you can test and refuse on its own
const TodoList = ({ todoData, events }) => (
  <>
    <AddTodoForm onTodoAdd={events.onTodoCreate} isLoading={todoData.isActionLoading} />
    <TodoItems todos={todoData.todoItems} onToggleClick={events.onTodoToggleUpdate} />
    {/* the error, the skeleton and the empty text, each with its own contract */}
  </>
);
```

**Why it matters:** In the first version a change to the filter puts the request and the form back under review. List the parts in the prompt, with one example call each, and the size is no longer the agent's to choose. The request itself moves to a [container](../server/container.html).

### 2. Copying a prop into state
**Mistake:** Seeding local state from a prop because the component needs a value it can change.

```jsx
// ❌ BAD: after the first render, isOn no longer follows the parent
const ToggleSwitch = ({ initialValue, onChange, label }) => {
  const [isOn, setIsOn] = useState(initialValue);

  const toggle = () => {
    setIsOn(!isOn);
    onChange(!isOn);
  };

  return <button type="button" role="switch" aria-checked={isOn} onClick={toggle}>{label}</button>;
};
```

```jsx
// ✅ GOOD: the caller owns the value, the switch asks for a change
const ToggleSwitch = ({ value, onChange, label }) => (
  <button type="button" role="switch" aria-checked={value} onClick={() => onChange(!value)}>
    {label}
  </button>
);
```

**Why it matters:** `useState` ignores its argument after the first render. When a save fails and the parent sets the value back to off, the first switch still says on. A test that only clicks passes for both, so test a prop that changes later.

### 3. A component defined inside a component
**Mistake:** Extracting a part in place, next to the JSX that uses it.

```jsx
// ❌ BAD: every render of List creates a new Row type
const List = ({ items }) => {
  const Row = ({ text }) => {
    const [note, setNote] = useState("");
    return <li>{text} <input aria-label="Note" value={note} onChange={(e) => setNote(e.target.value)} /></li>;
  };
  return <ul>{items.map((item) => <Row key={item.id} text={item.text} />)}</ul>;
};
```

```jsx
// ✅ GOOD: one Row type for the life of the page
const Row = ({ text }) => {
  const [note, setNote] = useState("");
  return <li>{text} <input aria-label="Note" value={note} onChange={(e) => setNote(e.target.value)} /></li>;
};

const List = ({ items }) => (
  <ul>{items.map((item) => <Row key={item.id} text={item.text} />)}</ul>
);
```

**Why it matters:** React treats the new function as a different component. It removes the old rows and mounts fresh ones, so typed notes and focus disappear whenever `List` renders again. The first render looks perfect. React's `static-components` lint rule catches it.

### 4. Tests that read the insides
**Mistake:** Asserting on a private variable because the test was written from the body.

```js
// ❌ BAD: passes even if the template ignores showAlert
await wrapper.vm.handleClose({});
expect(wrapper.vm.showAlert).toBe(false);
```

```js
// ✅ GOOD: uses the component the way a caller and a user do
const wrapper = mount(Alert, { props: { show: false, message: "Saved" } });
expect(wrapper.find(".alert").exists()).toBe(false);

await wrapper.setProps({ show: true });
await wrapper.get("button").trigger("click");
expect(wrapper.find(".alert").exists()).toBe(false);
```

**Why it matters:** The first test fails when you rename a variable and passes when the alert never closes. The second also fails on the Vue `Alert` above, at its first `expect`: `data()` starts `showAlert` at `true`, whatever `show` says. An agent asked to test a body it has just read will test that body. Give it the contract and ask for tests against that.

## Quick Quiz

{% include quiz.html id="component-1"
   question="An agent hands back three edits to <code>Alert</code>. Which one needs a look at every caller?"
   options="A|The close icon is a different shape;;B|The private <code>showAlert</code> variable is now <code>isOpen</code>;;C|<code>onCloseClick</code> is now <code>onClose</code>;;D|The padding uses a theme variable"
   correct="C"
   explanation="The event name is part of the contract. A JavaScript caller that still passes the old name gets no error, and the close event stops arriving. The other three are insides." %}

{% include quiz.html id="component-2"
   question="Which is the strongest reason to split a component in two?"
   options="A|The file has passed 100 lines;;B|One part keeps state that nothing else reads;;C|The design file draws it as two boxes;;D|Smaller components always render faster"
   correct="B"
   explanation="Private state marks a real boundary: the part can hold it without telling anyone. Length and design layers are hints, and splitting on them alone often produces a child that needs all of its parent's props." %}

{% include quiz.html id="component-3"
   question="The agent is building a settings screen that uses <code>Alert</code> as it is. What should it see of <code>Alert</code>?"
   options="A|Its stories, which show correct calls;;B|The whole folder, so that nothing about it is a surprise;;C|Its stylesheet, so that the screen can match its colours;;D|Nothing, the name is enough"
   correct="A"
   explanation="A caller needs the contract, and a story is a working example of it. The body and the stylesheet invite code that depends on private details. With nothing at all, the prop names are a guess." %}

{% include quiz.html id="component-4"
   question="A parent passes <code>value</code> and the component starts with <code>useState(value)</code>. Later the parent resets <code>value</code> to an empty string. What is on screen?"
   options="A|An empty field, because props win over state;;B|An empty field after a short delay;;C|A warning in the console;;D|The old text"
   correct="D"
   explanation="The argument to <code>useState</code> is read on the first render only. The value now has two owners and nothing keeps them in step. Let the parent own it, or make the reset explicit." %}

{% include quiz.html id="component-5"
   question="You asked for new insides for <code>Alert</code> and nothing else. Which finding should stop the merge until you understand it?"
   options="A|The story looks different;;B|<code>TodoList.component.jsx</code> is in the diff;;C|The component is 20 lines longer;;D|It draws with a different child component"
   correct="B"
   explanation="New insides are supposed to look and read differently. A caller that had to change means the contract moved, so every other caller needs checking as well." %}

## References

- [Sharing State Between Components](https://react.dev/learn/sharing-state-between-components), React documentation: controlled and uncontrolled components, one owner per value
- [Thinking in React](https://react.dev/learn/thinking-in-react), React documentation: finding the boundaries in a design
- [`static-components`](https://react.dev/reference/eslint-plugin-react-hooks/lints/static-components), React documentation: the lint rule behind mistake 3
- [Using shadow DOM](https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_shadow_DOM), MDN: insides the browser keeps private
- [`@scope`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@scope), MDN, April 2026: scoped styles without a framework, in all current browsers since March 2026
- [Tooltip Components Should Not Exist](https://tkdodo.eu/blog/tooltip-components-should-not-exist), Dominik Dorfmeister, November 2025: a worked case of drawing the boundary at the wrong level
- [Props](props.html) and [Events](events.html): the two halves of the contract, one at a time
