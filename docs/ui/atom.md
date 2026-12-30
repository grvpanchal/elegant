---
title: Atom
layout: doc
slug: atom
reviewed: 2026-12-24
---

# Atom

> - One component, one purpose, drawn from props
> - The bottom of the import graph: an atom never reaches up
> - The smallest unit you can hand an agent with its whole contract in view

## Key Insight

An atom is a component with one purpose that draws itself from props and imports nothing from the layers above it. A button, an input and a loader are atoms. The size matters less than the direction of the arrows: molecules, organisms and containers may depend on an atom, and an atom may depend on none of them. That one rule is why you can change how every button looks in a single file.

It is also why an atom is the safest thing to delegate to an agent. Everything needed to write it correctly fits in four short files, and everything that could go wrong shows up in its import list.

## Detailed Description

In [Atomic Design](atomic-design.html), atoms are the level that cannot be divided without losing its use. Split a button into a border and a label and neither part does a job. Keep it whole and it does exactly one.

### Where the boundary sits

In every Elegant template an atom lives in `src/ui/atoms/<Name>/`. What it may touch is fixed:

- **It may use** its own stylesheet, the theme's custom properties, small helpers from `src/utils`, and other atoms for a part of its own drawing. `Button` shows a `Loader` while it waits. `IconButton` is a `Button` around an `Image`.
- **It may not use** anything from `src/state`, `src/containers`, `ui/molecules` or `ui/organisms`. It does not fetch, dispatch or select.

You will often read that an atom must never contain another atom. The templates do not follow that, and the useful test is different: does the component still have one purpose? A button with a spinner is still a button. A label, an input and an error message together are a form field, which is a [molecule](molecule.html).

### Props are the whole contract

An atom has two channels. [Props](props.html) bring in what to draw, and [events](events.html) report what happened. With no third channel, apart from the theme lookup shown [below](#advanced-example-iconbutton-an-atom-built-from-atoms), you can read an atom's behaviour from its signature. The caller decides what a click means, and the atom only says that one happened.

Small display state is fine. An `Alert` that hides itself after its close button is pressed keeps a boolean, and nothing outside needs to know. State that another component reads is a different matter: it belongs in a [container](../server/container.html) or the [store](../state/store.html).

### Why this matters more when an agent types the code

An agent copies the pattern nearest to hand. Ask it for "a button that activates a user" in a repository with no visible atom rule, and the shortest correct answer puts the `fetch` inside the button. It works, it demos well, and it can never be used for anything else. Do that twenty times and the bottom layer of your interface knows about twenty endpoints.

The boundary is what you supply. The rest, meaning the markup, the class names and the test, is typing.

## Code Examples

### Basic Example: Button Atom across frameworks

The same button from four of the templates. It draws its children, swaps to a `Loader` while `isLoading` is true, and reports a click.

{::nomarkdown}<div class="code-tabs">{:/}

React
```jsx
// templates/chota-react-redux/src/ui/atoms/Button/Button.component.jsx
import Loader from "../Loader/Loader.component";
import './Button.style.css';

export default function Button(props) {
  const transformedProps = { ...props };
  delete transformedProps.isLoading;
  if (props.isLoading) {
    return (
      <button {...transformedProps} disabled={props.isLoading} className={`${props.className} loading-button`}>
        <Loader width="2px" size="1.2rem" color="#fff" />
      </button>
    );
  }
  return <button {...transformedProps}>{props.children}</button>;
}
```

Angular
```ts
// templates/chota-angular-ngrx/src/ui/atoms/Button/Button.component.ts
import { Component, Input, Output, EventEmitter, HostBinding } from '@angular/core';
import LoaderComponent from '../Loader/Loader.component';

@Component({
  selector: 'app-button',
  standalone: true,
  imports: [LoaderComponent],
  templateUrl: './Button.component.html',
  styleUrls: ['./Button.style.css'],
})
export default class ButtonComponent {
  @Input() isLoading = false;
  @Input() classes?: string;

  @HostBinding('attr.type')
  externalType: string | null = '';

  @Input()
  set type(value: string) {
    this._type = value;
    this.externalType = null;
  }
  get type() {
    return this._type;
  }
  private _type = '';

  get computedClasses() {
    return this.isLoading ? `${this.classes} loading-button` : this.classes;
  }

  @Output() onClick = new EventEmitter<Event>();
}
```

```html
<!-- Button.component.html -->
@if (isLoading) {
  <button [class]="computedClasses" [disabled]="isLoading">
    <app-loader width="2px" size="1.2rem" color="#fff"></app-loader>
  </button>
} @else {
  <button [type]="type || 'button'" (click)="onClick.emit($event)" [class]="computedClasses">
    <ng-content></ng-content>
  </button>
}
```

Vue
```vue
<!-- templates/chota-vue-pinia/src/ui/atoms/Button/Button.component.vue -->
<template>
  <button v-if="isLoading" :disabled="disabled" @click="$emit('onClick')" :class="getButtonClass()">
    <Loader width="2px" size="1.2rem" color="#fff" />
  </button>
  <button v-else :disabled="disabled" :type="type" @click="$emit('onClick')" :class="getButtonClass()">
    <slot />
  </button>
</template>

<script>
import { defineComponent } from 'vue'
import Loader from '../Loader/Loader.component.vue';

export default defineComponent({
  components: { Loader },
  props: ['isLoading', 'class', 'disabled', 'onClick', 'label', 'type'],
  methods: {
    getButtonClass() {
      return `${this.class} loading-button`;
    },
  },
})
</script>

<style scoped src="./Button.style.css"></style>
```

Web Components
```js
// templates/chota-wc-saga/src/ui/atoms/Button/Button.component.js
import { html } from "lit";
import style from './Button.style';
import "../Loader/app-loader";
import useComputedStyles from "../../../utils/theme/hooks/useComputedStyles";
import emit from "../../../utils/events/emit";

export default function Button(props) {
  useComputedStyles(this, [style]);
  if (props.isLoading) {
    return html`
      <button type="button" class=${`${props.classes} loading-button`}>
        <app-loader .width=${'2px'} .size=${'1.2rem'} .color=${'#fff'}>Loading...</app-loader>
      </button>
    `;
  }
  return html`
    <button type="button"
      class="${props.classes}"
      @click="${() => emit(this, "onClick", props)}">
      <slot></slot>
    </button>
  `;
}
```

{::nomarkdown}</div>{:/}

Read the import lists before the bodies. Each file reaches for its `Loader`, its stylesheet and, in the web component, two helpers from `utils`. None of them mentions a store or an endpoint. For children and clicks, the frameworks differ only in spelling:

- **Children.** `{props.children}` in React, `<ng-content>` in Angular, `<slot>` in Vue and in web components.
- **Click.** A plain prop in React, an `@Output()` in Angular, `$emit` in Vue, and a `CustomEvent` sent by the `emit` helper in Lit.

### Advanced Example: IconButton, an atom built from atoms

`IconButton` adds one decision to `Button`: which icon to draw, in a colour that suits the theme.

```jsx
// templates/chota-react-redux/src/ui/atoms/IconButton/IconButton.component.jsx
import { useAtomicContext } from "../../../utils/atomicContext";
import { iconSrc } from "../../../utils/icons";
import Button from "../Button/Button.component";
import Image from "../Image/Image.component";

export default function IconButton({
  iconName,
  alt,
  variant,
  size,
  color,
  onClick,
  ...props
}) {
  const { theme } = useAtomicContext();
  const themeColor = theme === "dark" ? "ffffff" : "";
  return (
    <Button
      className={`button icon-only ${variant}`}
      data-value={props["data-value"]}
      data-testid={props["data-testid"]}
      onClick={onClick}
    >
      <Image
        alt={alt}
        src={iconSrc(iconName, size, color ? color : themeColor)}
      />
    </Button>
  );
}
```

Copy one thing from here: `alt` is passed on to the image, because the icon is the button's only content and that text becomes its accessible name.

Reading the theme is an exception, not a pattern. A custom property cannot reach inside an `<img>`, so this atom has to ask which theme is on. It asks a context in `utils`, which the app fills from Redux, and never learns where the answer is kept. Where nothing fills it, as in a story, the theme is light. Wherever CSS can reach, take colours from the [theme](theme.html) instead.

## Context Engineering

An atom needs very little context, and that is a property you can protect. If an agent has to open a container to write a button, the boundary has already gone.

### What the agent needs to see

| Context | Why it earns its place |
| --- | --- |
| `src/ui/atoms/Button/` (component, style, story, test) | One finished sibling settles naming, file layout and prop style better than a page of rules |
| `src/ui/theme.css` | The custom properties it must use in place of hex values |
| [`ui-atom`](/skills/ui-atom/SKILL.md) skill | The boundary itself, loaded only when a file under `ui/atoms/` is open |
| The props and events you want, written out | The only part of the task that is not already in the repository |

**Leave out** the store, the API client and the screen the atom will appear on. Given the screen, an agent will shape the atom to fit it, and you get `ActivateUserButton` where you needed `Button`.

### A rule worth writing down

```markdown
## Atoms (src/ui/atoms)
- One purpose per atom. Props in, events out, no other channel.
- Never import from state/, containers/, molecules/ or organisms/.
- Colours and fonts come from theme.css custom properties.
- Use the native element: button, input, a. Never a div with onClick.
- Name props after the native attribute: onClick, onChange, value, disabled.
- Ship the component, style, story and test together. Copy Button/.
```

### How to check the result

- **Imports.** This prints nothing in a healthy template. One line is a failed review:

  ```bash
  grep -rnE "(state|containers|molecules|organisms)/" src/ui/atoms \
    --include='*.component.*' --exclude='*.spec.*'
  ```

- **Hard-coded colour.** `grep -rnE "#[0-9a-fA-F]{3,8}|hsl|rgb" src/ui/atoms --include='*.style.*'` prints one line in `chota-react-redux`. After the change it should print no extra lines.
- **Size.** The longest atoms in the templates are about 60 lines. At 100, ask which second purpose has moved in.
- **Isolation.** The story renders with nothing but props, plus a theme value if you want to see dark. If it needs a mock store, it is not an atom.

## Common Mistakes

### 1. Letting an atom do the work it reports
**Mistake:** Putting the request inside the button because the task mentioned both.

```jsx
// ❌ BAD: one endpoint is now part of the button
const Button = ({ userId }) => {
  const [loading, setLoading] = useState(false);

  const handleClick = async () => {
    setLoading(true);
    await fetch(`/api/users/${userId}/activate`, { method: "POST" });
    setLoading(false);
  };

  return <button onClick={handleClick}>{loading ? "Loading..." : "Activate"}</button>;
};
```

```jsx
// ✅ GOOD: the atom reports the click, the container decides what it means
const Button = ({ onClick, isLoading = false, children }) => (
  <button type="button" onClick={onClick} disabled={isLoading}>
    {isLoading ? <Loader /> : children}
  </button>
);
```

**Why it matters:** The first button works in one place. This is the most common way generated code crosses the boundary, because it is the shortest path to a working demo. Move the request to a [container](../server/container.html) and the same button serves every screen.

### 2. A new spelling for the same prop
**Mistake:** Each atom gets the names that sounded right on the day it was written.

```jsx
// ❌ BAD: three atoms, three ways to say "it changed"
const Button = ({ clickHandler, text }) => { /* ... */ };
const Input = ({ onChange, value }) => { /* ... */ };
const Checkbox = ({ onUpdate, isOn }) => { /* ... */ };
```

```jsx
// ✅ GOOD: the native names, everywhere
const Button = ({ onClick, children, ...props }) => { /* ... */ };
const Input = ({ onChange, value, ...props }) => { /* ... */ };
const Checkbox = ({ onChange, checked, ...props }) => { /* ... */ };
```

**Why it matters:** Each generated atom becomes an example for the next one. Mixed names teach the agent that any name will do, and callers have to look every atom up. Native names need no explanation, for a person or a model.

### 3. A div that looks like a button
**Mistake:** Building the control from a generic element because it looks the same on screen.

```jsx
// ❌ BAD: no focus, no Enter or Space, no role, no name
const IconButton = ({ onClick, icon }) => (
  <div onClick={onClick}>
    <Icon name={icon} />
  </div>
);
```

```jsx
// ✅ GOOD: the browser does the work
const IconButton = ({ onClick, icon, label }) => (
  <button type="button" onClick={onClick} aria-label={label}>
    <Icon name={icon} aria-hidden="true" />
  </button>
);
```

**Why it matters:** A mouse cannot tell these two apart, so the bad version passes a demo. A keyboard or a screen reader finds it at once, on every screen that uses the atom. See [Accessibility](accessibility.html).

## Quick Quiz

{% include quiz.html id="atom-1"
   question="Which statement decides whether a component is an atom?"
   options="A|It is under 20 lines long;;B|It never renders another component;;C|It has one purpose, draws from props and imports nothing from the layers above it;;D|It is used on more than one page"
   correct="C"
   explanation="Purpose and dependency direction decide it. Button renders a Loader and is still an atom. Length and reuse are useful signals, but they do not define the level." %}

{% include quiz.html id="atom-2"
   question="You ask an agent for a button that deletes a todo. Where should the delete request end up?"
   options="A|In the button, so that it is self-contained;;B|In the container that renders the button;;C|In a hook that the button imports, so that its markup stays clean"
   correct="B"
   explanation="The atom reports a click. The container knows which todo it was and what deleting means. A button that sends its own request can only ever do that one job." %}

{% include quiz.html id="atom-3"
   question="Which file adds the least when an agent writes a new Badge atom?"
   options="A|<code>src/ui/atoms/Button/Button.component.jsx</code>;;B|<code>src/ui/theme.css</code>;;C|<code>src/state/todo/todo.reducer.js</code>;;D|The ui-atom skill"
   correct="C"
   explanation="An atom never touches the store, so the reducer only spends context and suggests a dependency that must not exist. The sibling, the tokens and the skill each settle a real question." %}

{% include quiz.html id="atom-4"
   question="A generated atom looks right in Storybook. Which check most directly shows that the boundary held?"
   options="A|A screenshot in light and dark themes;;B|A search of its imports for state/, containers/, molecules/ and organisms/;;C|The number of props it accepts;;D|Whether the code is formatted"
   correct="B"
   explanation="The boundary is about dependencies, and dependencies are written at the top of the file. A screenshot shows how it looks and says nothing about what it reaches for." %}

{% include quiz.html id="atom-5"
   question="How should an atom offer primary, secondary and danger looks?"
   options="A|One atom with a variant prop;;B|Three components, one per look;;C|One atom with a prop for each colour"
   correct="A"
   explanation="A look is a value, so it is a prop. Make a second component only when the behaviour differs. Three near-identical files also give an agent three patterns to choose from." %}

## References

- [Atomic Design, chapter 2: Atoms](https://atomicdesign.bradfrost.com/chapter-2/#atoms), Brad Frost
- [Agentic Design Systems in 2026](https://bradfrost.com/blog/post/agentic-design-systems-in-2026/), Brad Frost, December 2025: why agents should be limited to a design system's own components
- [Context Engineering for Coding Agents](https://martinfowler.com/articles/exploring-gen-ai/context-engineering-coding-agents.html), Birgitta Böckeler, February 2026: rules, skills and keeping context small
- [Keeping Components Pure](https://react.dev/learn/keeping-components-pure), React documentation
- [AI cannot hold your architecture, so you have to](/blog/ai-cannot-hold-your-architecture.html): the argument behind these checks
- [Molecule](molecule.html): the next level up, where atoms start to combine
