---
title: Attributes
layout: doc
slug: attributes
reviewed: 2026-12-24
---

# Attributes

> - A name and a string on the tag, readable from outside your JavaScript
> - "False" is written three ways, depending on the kind of attribute
> - The source of a binding can look right while the markup is wrong

## Key Insight

An attribute is a name and a string written on an element's tag, where the browser, CSS, assistive technology and tests can all read it. A property is a field on the DOM object. It can hold any type, and only JavaScript sees it.

Frameworks let you write both with one syntax, then choose between them for you, and they do not choose alike. Bind `disabled` to `false` on a link, and React writes no attribute while Vue writes `disabled="false"`. No error appears, and the source reads correctly in both. So judge an attribute by the rendered markup, never by the line that produced it.

## Detailed Description

[Props](props.html) are the contract between two of your components. Attributes are the contract between your component and everything that did not come from your code: the browser, a stylesheet, a screen reader, a test, a crawler. They read what is on the tag, and your prop names mean nothing to them.

### Attribute or property

An element keeps the two in separate places, and how they are linked depends on the name:

- **Linked both ways.** `id`, `href` and `disabled` are reflected. Set either side and the other follows.
- **Linked at the start.** `value` and `checked` attributes only give the starting state. Once somebody types, the text lives in the property. `setAttribute("value", "")` then changes the markup and leaves the text on the screen.
- **Not linked.** A property you make up, such as `link.disabled = true` on an `<a>`, never reaches the markup.

HTML sent by a server holds attributes only, so whatever must be right before the script of a [server-rendered page](../server/ssr.html) runs has to be an attribute.

Custom elements add a condition: they are told about an attribute only if the class lists its name in `observedAttributes`. `app-input` in the Lit template lists none, so the `name="checkbox"` written on it never arrives. Set it as a property, `.name`, and it does.

### Three ways to say false

Most broken bindings come from treating these three kinds as one.

| Kind | Examples | How false is written |
| --- | --- | --- |
| Boolean | `disabled`, `required`, `checked` | The attribute is absent. `disabled="false"` still disables a button |
| Fixed words, including most ARIA states | `aria-expanded`, `aria-pressed`, `draggable` | The word `false`. Absent means something else |
| Your own | `data-open`, `data-filter` | As you decide. `dataset.open` gives back the string `"false"`, which is truthy |

The second row catches people who have just learnt the first. To a screen reader, a button without `aria-expanded` is one that opens nothing.

### Which attribute should carry it

Take the first that fits:

1. **A native attribute.** `required` validates a field. `popovertarget` opens a popover and [exposes its expanded state](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API/Using), with no handler and no state of yours.
2. **An ARIA attribute**, when assistive technology needs a state that HTML has no word for.
3. **A `data-*` attribute**, for a short hook that your own CSS, tests or a delegated listener will read. HTML lower-cases names, so write `data-user-id` and read `dataset.userId`.
4. **No attribute.** Objects, long text and values that change on every frame stay in props or [state](../state/index.html).

An attribute that the element does not define is not on this list. HTML gives `disabled` to form controls. On an `<a>` it is noise.

### Where attributes are written

An [atom](atom.html) is the usual place. It receives your words, such as `isActive`, and translates them into the browser's, such as `aria-pressed`. A [container](../server/container.html) that passes `aria-pressed` down is doing the atom's job from too far away.

Passing the remaining props through with `{...props}` is useful, because callers can then add an `id` or a `data-testid`. It also puts your private names on the tag. React writes `variant="clear"` into the HTML and logs an error for `isLoading`. The React `Button` atom deletes `isLoading` before it spreads, for this reason.

### Values that run as code

An inline `onclick="…"` is a string that the browser compiles, and a strict content security policy blocks it. Bind a listener instead, as [Events](events.html) describes.

A URL can carry code too. Given `javascript:alert(1)` for an `href`, Angular 21 and React 19 replace it, while Vue 3 and Lit 3 write it as it is. If users can supply the address, check that it starts with `https:` where it enters your application.

### What an agent gets wrong here

It writes a line that is correct in a different framework. `disabled={isSaving}` is right in JSX, and `disabled=${isSaving}` is wrong in Lit. `htmlFor` is right in React and means nothing in a Lit template. Both compile, neither logs an error, and a reviewer who works in React reads straight past them. Review the output instead.

## Code Examples

### Basic Example: one attribute of each kind

A filter button that can be selected, and that is disabled while a save is running. The click is left out to keep the attributes in view.

{::nomarkdown}<div class="code-tabs">{:/}

React
```jsx
export default function FilterButton({ filter, isActive = false, isSaving = false, children }) {
  return (
    <button type="button" disabled={isSaving} aria-pressed={isActive} data-filter={filter}>
      {children}
    </button>
  );
}
```

Angular
```ts
import { Component, input } from '@angular/core';

@Component({
  selector: 'app-filter-button',
  template: `
    <button type="button"
      [disabled]="isSaving()"
      [attr.aria-pressed]="isActive()"
      [attr.data-filter]="filter()">
      <ng-content />
    </button>
  `,
})
export class FilterButtonComponent {
  filter = input.required<string>();
  isActive = input(false);
  isSaving = input(false);
}
```

Vue
```vue
<script setup>
defineProps({ filter: String, isActive: Boolean, isSaving: Boolean });
</script>

<template>
  <button type="button" :disabled="isSaving" :aria-pressed="isActive" :data-filter="filter">
    <slot />
  </button>
</template>
```

Web Components
```js
import { html } from "lit";

export default function FilterButton({ filter, isActive = false, isSaving = false }) {
  return html`
    <button type="button" ?disabled=${isSaving} aria-pressed=${isActive} data-filter=${filter}>
      <slot></slot>
    </button>
  `;
}
```

{::nomarkdown}</div>{:/}

All four bindings produce the same attributes:

```html
<!-- isActive and isSaving are false -->
<button type="button" aria-pressed="false" data-filter="active">Active</button>

<!-- isActive and isSaving are true -->
<button type="button" disabled="" aria-pressed="true" data-filter="active">Active</button>
```

`disabled` comes and goes, and `aria-pressed` is there in both states. The spelling is what differs:

- **Lit makes you say which.** `?name` is a boolean attribute, `.name` is a property, and a bare `name` writes text.
- **Angular has two forms.** `[disabled]` sets the property. `[attr.disabled]` writes text, and only `null` or `undefined` removes it.
- **React and Vue decide by name.** React keeps its own list. Vue sets a property when the element has one by that name, with a few exceptions, and otherwise writes text.

The defaults matter as well. If `isActive` were undefined, React would drop `aria-pressed` and Lit would write it empty.

### Practical Example: one line, three results

The `Link` atom in the `chota-*` templates passes `isActive` to `disabled` on an `<a>`. Read the source first.

{::nomarkdown}<div class="code-tabs">{:/}

React
```jsx
// templates/chota-react-redux/src/ui/atoms/Link/Link.component.jsx
// ...
  <a
    href="#"
    className={`button ${isActive ? "primary" : "outline"}`}
    onClick={onClick}
    disabled={isActive}
    role="button"
  >
    {children}
  </a>
```

Angular
```html
<!-- templates/chota-angular-ngrx/src/ui/atoms/Link/Link.component.html -->
<a
  href="#"
  type="button"
  (click)="onClick.emit($event)"
  [class]="classes"
  [attr.disabled]="isActive"
  role="button"
>
  <ng-content></ng-content>
</a>
```

Vue
```vue
<!-- templates/chota-vue-pinia/src/ui/atoms/Link/Link.component.vue -->
<template>
  <a href="#" :class="getLinkClass()" :disabled="isActive" role="button" @click="handleClick">
    <slot />
  </a>
</template>
```

Web Components
```js
// templates/chota-wc-saga/src/ui/atoms/Link/Link.component.js
// ...
    <a
      href="#"
      class=${`button ${isActive ? "primary" : "outline"}`}
      @click=${() => emit(this, "onClick", onClick)}
      .disabled=${isActive}
      role="button"
    >
      <slot></slot>
    </a>
```

{::nomarkdown}</div>{:/}

This is the `disabled` attribute that Chromium then holds, with React 19.2, Angular 21.2, Vue 3.5 and Lit 3.3:

| Template | `isActive` is false | `isActive` is true |
| --- | --- | --- |
| React | absent | `disabled=""` |
| Angular | `disabled="false"` | `disabled="true"` |
| Vue | `disabled="false"` | `disabled="true"` |
| Lit | absent | absent |

An `<a>` has no `disabled` property, so Vue falls back to text here, although the same binding on a `<button>` works. In Lit, `.disabled` sets a field that nothing reads.

The line is a mistake in all four, because a link cannot be disabled. No style matches it either: chota dims `button:disabled` and `input:disabled`. The colour comes from the class, so the screen looks right, and a screen reader is never told which filter is on. The `FilterButton` above says it with `aria-pressed`.

### Advanced Example: a test that reads the attribute

The Stencil template builds the same filters from Ionic segment buttons, which have the role `tab`. Its test asks for the state from outside.

```tsx
// templates/stencil-wc-saga/src/ui/molecules/FilterGroup/FilterGroup.test.tsx
// ...
    await expect.element(page.getByRole('tab', { name: 'All' })).toEqualAttribute('aria-selected', 'true');
    // Ionic takes the click on <ion-segment-button>, around the text; `force` allows that.
    await page.getByText('Active').click({ force: true });
    expect(onFilterClick.mock.calls).toEqual([['SHOW_ACTIVE']]);
    await expect.element(page.getByRole('tab', { name: 'Active' })).toEqualAttribute('aria-selected', 'true');
```

The `Link` tests in the Angular and Vue templates check the class name and never the `disabled` line. They would pass with any row of the table above.

## Context Engineering

An agent asked to fix an attribute usually gets the component file, which is the one place where the fault does not show. Give it the output too.

### What the agent needs to see

| Context | Why it earns its place |
| --- | --- |
| The rendered tag in each state, copied from `outerHTML` | It turns "the filter state is not announced" into two lines to compare |
| `src/ui/atoms/Input/` from the same template | It shows how this framework binds `value` and `checked`. In Lit, fix its label first (mistake 2) |
| The CSS selectors that depend on state, such as `button:disabled` | They decide what has a visible effect. Without them the agent adds a class that repeats the attribute |
| [`ui-attributes`](/skills/ui-attributes/SKILL.md) skill | The boolean and ARIA rules for false, loaded while a component file is open |

**Leave out** the same component written for another framework. When an agent ports a React file to Lit, `htmlFor` comes across with it, and Lit accepts any attribute name. Describe the props and paste the markup you expect instead. Leave out minified CSS as well. `ChotaCSS.js` in the Lit template is 18 KB, and two of its selectors answer the question.

### A rule worth writing down

This one is for the Lit template. Swap the two spelling lines for your own framework.

```markdown
## Attributes (src/ui)
- disabled, required, checked: present or absent. Never ="true" or ="false".
- aria-expanded, aria-pressed, aria-selected: once used, true or false in every state, never removed.
- Lit: ?disabled for booleans, .value and .checked for what a user can change.
- Lit: labels use for, not htmlFor. Classes use class, not className.
- disabled goes on form controls only, never on an <a> or a <div>.
- data-* holds an id or one word. No JSON, no personal data.
- A new state attribute comes with a test that reads it by role, in both states.
```

### How to check the result

- **Known bad spellings.** Run the search below inside a template. On the review date it printed three lines across the eleven templates, and all three are faults: `Link` in Angular, and the labels of `Input` and `TodoItem` in Lit. It misses Vue's `Link`, where the fault depends on the element.

  ```bash
  grep -rnE '\[attr\.(disabled|checked|required)\]|htmlFor=\$|(disabled|checked|required)="(true|false)"' src
  ```

- **The markup.** Select the element in DevTools and run `$0.outerHTML` in each state. A boolean attribute appears in one of them, an ARIA state in both.
- **The state, by role.** In Testing Library, `getAllByRole("button", { pressed: true })` should find exactly one filter. With the chota templates' `Link` it finds none.
- **The label.** `$0.labels.length` on an input is at least 1. In the Lit template's `Input` it is 0.

## Common Mistakes

### 1. Writing the word "false" on a boolean attribute
**Mistake:** Using the text form of a binding for an attribute that works by presence.

```js
// ❌ BAD: renders disabled="false", so the button never works
html`<button disabled=${isSaving}>Save</button>`;
```

```js
// ✅ GOOD: ? adds or removes the attribute
html`<button ?disabled=${isSaving}>Save</button>`;
```

**Why it matters:** The button is dead from the first render, and the line differs from correct JSX by one character. In Angular the same fault is spelt `[attr.disabled]="isSaving"`. On a `<button>`, React and Vue turn a boolean into presence or absence for you, so code carried over from them arrives without the `?`.

### 2. JSX names outside JSX
**Mistake:** Carrying `htmlFor`, `className` or `onClick` into a template language that writes attributes as you spell them.

```js
// ❌ BAD: renders htmlfor="todo", which labels nothing
html`<label htmlFor=${id}>New todo</label><input id=${id} />`;
```

```js
// ✅ GOOD: the HTML name
html`<label for=${id}>New todo</label><input id=${id} />`;
```

**Why it matters:** The label is on the screen, so the form looks finished. Clicking it does not focus the field, and the field has no accessible name. The Lit template has this fault in two places.

### 3. Removing an ARIA state when it is false
**Mistake:** Applying the boolean rule to an attribute whose value is a word.

```jsx
// ❌ BAD: a closed menu button is announced as a plain button
<button type="button" aria-expanded={isOpen || undefined}>Menu</button>
```

```jsx
// ✅ GOOD: "false" is part of the message
<button type="button" aria-expanded={isOpen}>Menu</button>
```

**Why it matters:** `|| undefined` is the right way to drop most optional attributes, so it looks like good practice here too. A screen reader user is then not told that the button opens anything until it has been pressed.

### 4. A whole record in `data-*`
**Mistake:** Serialising an object onto the element so that a click handler can find it.

```jsx
// ❌ BAD: a second copy of the user, in the page, for any script to read
<li data-user={JSON.stringify(user)}>{user.name}</li>
```

```jsx
// ✅ GOOD: an id on the element, the record in state
<li data-user-id={user.id}>{user.name}</li>
```

**Why it matters:** The copy goes stale as soon as the state changes, and every script on the page can read the email address in it. Without the `JSON.stringify` it is worse: the attribute says `[object Object]`.

## Quick Quiz

{% include quiz.html id="attributes-1"
   question="An Angular button is bound with <code>[attr.disabled]=&quot;isSaving&quot;</code>. Users report that Save never works, even when nothing is saving. Why?"
   options="A|Angular writes the attribute once and never updates it;;B|The binding writes <code>disabled=&quot;false&quot;</code>, and the attribute only has to be present;;C|The binding needs the property name <code>isDisabled</code>"
   correct="B"
   explanation="An attr binding writes text, and only null or undefined removes the attribute. Bind the property with <code>[disabled]</code> and Angular adds or removes it for you." %}

{% include quiz.html id="attributes-2"
   question="What should a menu button carry while its menu is closed?"
   options="A|No <code>aria-expanded</code>, because false means absent;;B|<code>aria-expanded=&quot;&quot;</code>;;C|<code>data-open=&quot;false&quot;</code>, so that CSS can hide the menu;;D|<code>aria-expanded=&quot;false&quot;</code>"
   correct="D"
   explanation="ARIA states are words. Absent says that the button expands nothing, which is a different message from closed. A data attribute reaches your CSS, but no screen reader reads it." %}

{% include quiz.html id="attributes-3"
   question="After the user has typed in a field, a script calls <code>input.setAttribute(&quot;value&quot;, &quot;&quot;)</code> and the text stays. What clears it?"
   options="A|Setting <code>input.value</code> to an empty string;;B|Calling <code>removeAttribute(&quot;value&quot;)</code> first, then setting it again;;C|Calling <code>setAttribute</code> again after the field has lost focus"
   correct="A"
   explanation="The attribute is the starting value. After typing, the current text is held by the property, so that is the one to change." %}

{% include quiz.html id="attributes-4"
   question="A screen reader does not announce which filter is on, and you hand the fix to an agent. What helps most beside the component file?"
   options="A|The same component from the React version of the app, as a working example;;B|The complete list of ARIA attributes;;C|The rendered tag with the filter on, and again with it off"
   correct="C"
   explanation="The two tags show that nothing a screen reader uses changes between the states, which the source hides. A file in another framework brings its spelling along, and a full ARIA list still leaves the choice open." %}

{% include quiz.html id="attributes-5"
   question="An agent has added a selected state to a tab. Which check would fail if the attribute were wrong?"
   options="A|A test that finds the tab by role and selected state;;B|A screenshot of both states;;C|A type check of the component's props;;D|A test that the class name contains primary"
   correct="A"
   explanation="A query by role and state reads what assistive technology reads. The class, the colour and the types can all be right while the attribute is missing, as they are in the chota templates' Link." %}

## References

- [HTML Standard: Boolean attributes](https://html.spec.whatwg.org/multipage/common-microsyntaxes.html#boolean-attributes): "true" and "false" are not allowed as values
- [Attribute reflection](https://developer.mozilla.org/en-US/docs/Web/API/Document_Object_Model/Reflected_attributes), MDN, updated March 2026: which properties follow their attribute, and how booleans and ARIA map
- [HTML attributes vs DOM properties](https://jakearchibald.com/2024/attributes-vs-properties/), Jake Archibald, April 2024: the difference in full, with each framework's approach
- [Expressions](https://lit.dev/docs/templates/expressions/), Lit documentation: `?`, `.` and removing an attribute
- [Binding dynamic text, properties and attributes](https://angular.dev/guide/templates/binding), Angular documentation
- [Attribute Coercion Behavior](https://v3-migration.vuejs.org/breaking-changes/attribute-coercion.html), Vue 3 migration guide: why Vue 3 writes `false` as text
- [Props](props.html): the contract on the other side of the component
- [Accessibility](accessibility.html): choosing the role and state that a control needs
