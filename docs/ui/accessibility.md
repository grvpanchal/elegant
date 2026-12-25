---
title: Accessibility
layout: doc
slug: accessibility
reviewed: 2026-12-24
---

# Accessibility

> - Every control owes its user a name, a role, a value and a working keyboard
> - Native elements supply most of that; ARIA changes what is announced, never what happens
> - The demo passes without it, so write it in the prompt, the rules and the check

## Key Insight

Accessibility means people can use your interface with whatever they have: a keyboard, a screen reader, zoomed text, voice control or a mouse. Most of it comes free with the right element. A real button has a role, takes focus and answers to Enter and Space before you write a line.

The hard part is noticing when it is gone. A control that only a mouse can use looks right in a screenshot, works in the demo and passes its click test. So an agent has to be told three times: in the prompt, in the rule file, and in a check that uses the keyboard.

## Detailed Description

[WCAG 2.2](https://www.w3.org/TR/WCAG22/) is the shared standard, and level AA is the usual target. Its criteria sit under four principles: Perceivable, Operable, Understandable and Robust. It is a legal matter too: the [European Accessibility Act](https://commission.europa.eu/strategy-and-policy/policies/justice-and-fundamental-rights/disability/european-accessibility-act-eaa_en), which covers e-commerce and banking among other services, [took effect on 28 June 2025](https://accessible-eu-centre.ec.europa.eu/content-corner/news/eaa-comes-effect-june-2025-are-you-ready-2025-01-31_en).

### Name, role and value

The browser turns your DOM into a second tree, the accessibility tree. Screen readers and voice control work from that tree, not from your pixels. For each control it holds a role (button), a name (Delete Buy milk) and a value or state (pressed, expanded, checked). A native [element](element.html) fills in the role, the state, the focus and the keys. You supply the name.

ARIA edits that tree and nothing else. `role="button"` on a heading makes it announced as a button, with no focus, no Enter and no Space. The ARIA authoring guide puts it as [a role is a promise](https://www.w3.org/WAI/ARIA/apg/practices/read-me-first/): whoever writes the role also writes the keyboard behaviour. How each framework binds these attributes is in [Attributes](attributes.html).

### Which layer answers for what

| Layer | Its share |
| --- | --- |
| Atom | The native element, its name, visible focus, its state attribute |
| Molecule | Label, hint and error tied to the input by id |
| Organism | Headings in order, and a place where results are announced |
| Template | Landmarks: one `main`, a `nav`, a skip link |
| Container | The data a name needs, such as which todo a button deletes |
| Page and router | The document title, and focus after a client-side navigation |
| Theme | Contrast: 4.5:1 for text, 3:1 for large text and control borders |

A fault in an atom repeats on every screen. A fault in composition, such as two `main` elements or a skipped heading level, shows in no single component, so check the assembled page as well as the stories.

The last row is easy to miss when you add a second [theme](theme.html). The templates' primary colour, `#3b48a6`, measures 7.88:1 on the white background and 2.66:1 on the black one, so a focus border that passes in light fails in dark.

### Four decisions to make

- **Is there an element for this?** Use `button`, `select` or `dialog` before you build one. A dropdown of links is a `button` with `aria-expanded` and a plain list. `role="menu"` is for application menus, and it promises arrow keys.
- **What is it called?** Use visible text where you can. An icon button needs the action and its object. An image's `alt` says what the picture tells the reader, and a decorative one gets `alt=""`.
- **Where does focus go?** Into a dialog when it opens, back to the opener when it closes, and to a sensible neighbour when the focused item is deleted.
- **Who hears the result?** Saving and failing change the page away from the focus, so the message needs a live region, an element whose changes a screen reader announces.

### What gets built when nobody asks

A task describes what the screen shows: a theme toggle, top right, beside the title. The shortest markup that fits is a second heading with a click handler, and all seven `chota-*` templates contain it, each in its own syntax: `<h1 role="button" onClick={…}>`. The role is there. In Chromium the Tab key still skips it, so nobody can change the theme from a keyboard.

It also has a passing test. In `chota-react-redux` the test finds the toggle with `getByRole("button")` and calls `fireEvent.click`, which sends a click to any node, focusable or not. No rule or test in the template mentions a keyboard, so nothing failed.

## Code Examples

### Basic Example: One text field in four frameworks

This is the `Input` atom in four of the templates. For each one, work out what a screen reader calls the field.

{::nomarkdown}<div class="code-tabs">{:/}

React
```jsx
// templates/chota-react-redux/src/ui/atoms/Input/Input.component.jsx
export default function Input(props) {
  let id = props.id;
  if (!id) {
    id = Math.random();
  }
  return (
    <>
      <label htmlFor={id} className="sr-only">
        {props.name || "Some Label"}
      </label>
      <input {...props} id={id} />
    </>
  );
}
```

Angular
{% raw %}
```html
<!-- templates/chota-angular-ngrx/src/ui/atoms/Input/Input.component.html -->
<label [for]="id" class="sr-only">{{ name || 'Some Label' }}</label>
<input
  [id]="id"
  [type]="type"
  [value]="value"
  [checked]="checked"
  [disabled]="disabled"
  [placeholder]="placeholder"
  (input)="onInput($event)"
/>
```
{% endraw %}

Vue
```vue
<!-- templates/chota-vue-pinia/src/ui/atoms/Input/Input.component.vue -->
<template>
  <input :id="id" :name="name" :type="type || 'text'" :disabled="disabled" :alt="alt" :placeholder="placeholder"
    :class="getImageClass()"  @click="$emit('onClick', $event)" @input="$emit('onInput', $event)" :value="value" :checked="checked"  />
</template>
```

Web Components
```js
// templates/chota-wc-saga/src/ui/atoms/Input/Input.component.js
// ...
export default function Input(props) {
  useComputedStyles(this, [style]);
  let id = props.id;
  if (!id) {
    id = Math.random();
  }
  return html`
      <label htmlFor=${id} class="sr-only">
        ${props.name || "Some Label"}
      </label>
      <input 
        type=${props.type}
        .value=${props.value}
        .checked=${props.checked}
        id=${props.id}
        name=${props.name}
        placeholder=${props.placeholder}
        @change=${(e) => emit(this, "onChange", e)}
        @input=${(e) => emit(this, "onInput", e)}
      />
   `;
}
```

{::nomarkdown}</div>{:/}

The todo form passes a placeholder and no name, and the four fields look the same on screen. Their accessible names in Chromium are:

- **React:** "Some Label". The label is linked correctly, and its text is a fallback that nobody replaced.
- **Angular:** "Add your task", the placeholder. The `id` defaults to an empty string, so `for` points at nothing.
- **Vue:** the placeholder again, because there is no label.
- **Web Components:** the placeholder again. `htmlFor` is a DOM property. Lit writes it as an attribute, and HTML knows only `for`.

A scan with axe, an automated accessibility checker, passes all four. A placeholder is a weak name, since it disappears as soon as someone types, and "Some Label" is worse. The repair is to make `label` a required prop, delete the fallback, and take the id from `useId` in React rather than `Math.random()`.

### Practical Example: A toggle the keyboard can reach

`stencil-wc-saga` has the same theme toggle, built as a button. Its name says what will happen, and the icon is hidden from the tree so that it is not announced twice.

```tsx
// templates/stencil-wc-saga/src/ui/organisms/SiteHeader/SiteHeader.component.tsx
// ...
          <ion-title role="heading" aria-level="1">
            {brandName}
          </ion-title>
          <ion-buttons slot="end">
            <ion-button
              aria-label={`Switch to ${isDark ? 'light' : 'dark'} theme`}
              onClick={() => this.events.onThemeChangeClick()}
            >
              <ion-icon slot="icon-only" icon={isDark ? sunnyOutline : moonOutline} aria-hidden="true"></ion-icon>
            </ion-button>
          </ion-buttons>
```

The same template's filters show the kind of test that would have caught the heading. It presses keys and never clicks:

```tsx
// templates/stencil-wc-saga/src/ui/molecules/FilterGroup/FilterGroup.test.tsx
// ...
  it('works from the keyboard', async () => {
    // ...
    await root.shadowRoot!.querySelector('ion-segment-button')!.setFocus();
    await userEvent.keyboard('{ArrowRight}{Enter}');
    expect(onFilterClick.mock.calls).toEqual([['Completed']]);
    // ...
  });
```

### Advanced Example: A modal the browser runs for you

Hand-written dialogs need a focus trap, an Escape handler and code to restore focus. `showModal()` does all three.

```jsx
import { useEffect, useId, useRef } from "react";

export default function ConfirmDialog({ open, title, children, onConfirm, onClose }) {
  const ref = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open) dialog.close();
  }, [open]);

  return (
    <dialog ref={ref} aria-labelledby={titleId} onClose={onClose}>
      <h2 id={titleId}>{title}</h2>
      {children}
      <button type="button" onClick={onClose}>Cancel</button>
      <button type="button" onClick={onConfirm}>Delete</button>
    </dialog>
  );
}
```

Focus lands on Cancel, Tab cannot reach the page behind, and Escape closes the dialog and returns focus to the button that opened it. Three things remain yours: the title, which button comes first, and setting `open` to false in the parent when `onClose` fires.

## Context Engineering

A [2025 study](https://arxiv.org/abs/2502.10884) watched 16 developers without accessibility training work with a coding assistant. They did not ask for accessibility, they left placeholder attributes in the generated code, and they could not tell whether the result complied. Those are a missing prompt, a missing rule and a missing check.

### What the agent needs to see

| Context | Why it earns its place |
| --- | --- |
| The names, keys and announcements, written in the task | No screenshot shows them, so the agent would have to guess |
| `src/ui/atoms/` file list | It composes `Button` and `Input` when it knows they exist |
| `src/ui/molecules/FilterGroup/FilterGroup.test.tsx` in `stencil-wc-saga` | A keyboard test to copy, which sets the bar for the next one |
| `src/ui/theme.css` | The colour pairs to measure, and the `.sr-only` class |
| [`ui-accessibility`](/skills/ui-accessibility/SKILL.md) skill | The rules, loaded when a UI file is open |

**Leave out** the full text of WCAG and the ARIA specification. A list of roles invites roles, and most components need none. In [WebAIM's 2026 survey](https://webaim.org/projects/million/) of a million home pages, those with ARIA averaged 59.1 detected errors and those without averaged 42. That is only a correlation, but it fits the W3C's own advice that no ARIA is better than bad ARIA. Name one [ARIA pattern](https://www.w3.org/WAI/ARIA/apg/patterns/) only when the task needs a widget HTML does not have.

### A rule worth writing down

```markdown
## Accessibility (src/ui)
- On native elements, onClick goes on a button, an input or a link with a real href.
- Every name makes sense read alone: "Delete Buy milk", not "icon" or "Some Label".
- No fallback text for a missing label. Make the prop required.
- State is an attribute as well as a colour: aria-pressed, aria-expanded, aria-invalid.
- A role other than the native one ships with its keyboard code and a keyboard test.
- Errors render inside role="alert", other results inside role="status".
- Tests find controls with getByRole and a name.
- No eslint-disable for jsx-a11y without the reason on the same line.
```

### How to check the result

- **Handlers on the wrong element.** In `chota-react-redux` this prints one line, the theme toggle described above. It reads a line at a time, so a tag split over several lines escapes it:

  ```bash
  grep -rnE '<(div|span|li|h[1-6])[^>]*onClick' src/ui \
    --include='*.component.jsx'
  ```

- **Keyboard.** Press Tab through the page. You can reach every control, see where you are, and work each button with Enter and Space. In `stencil-wc-saga`, `npx vitest run src/ui/molecules/FilterGroup src/ui/organisms/SiteHeader` passes 3 tests in a real Chromium, one of them by keyboard alone.
- **Names.** Switch the Elements panel in Chrome DevTools to the accessibility tree and read only the names. Two buttons with the same name are a fault, and so is a name like "icon".
- **Scan.** Every template installs `@storybook/addon-a11y`, which runs axe on the open [story](story.html), and none sets [`parameters.a11y.test`](https://storybook.js.org/docs/writing-tests/accessibility-testing), so a violation stops nothing. Set it to `'error'` and run stories through the Vitest addon. A pass is only a floor: axe-core 4.11 reports nothing on a `div` with a click handler, and one minor best-practice note on the heading toggle.

## Common Mistakes

### 1. Adding the role and not the behaviour
**Mistake:** Answering "make it accessible" with ARIA on the element that was already wrong.

```jsx
// ❌ BAD: announced as a button, never reached by Tab
<h1 role="button" onClick={onThemeChangeClick}>🌙</h1>
```

```jsx
// ✅ GOOD: focus, Enter and Space come with the element
<button type="button" aria-label="Switch to dark theme" onClick={onThemeChangeClick}>
  <span aria-hidden="true">🌙</span>
</button>
```

**Why it matters:** The role is what shows up in a diff, so the change looks finished in review. The keyboard is still locked out, the button's name is an emoji, and HTML does not allow that role on a heading in the first place.

### 2. A name that exists and says nothing
**Mistake:** Filling the attribute a tool complained about with whatever text is nearest.

```jsx
// ❌ BAD: a label nobody wrote, and two buttons called "edit"
<label htmlFor={id}>{name || "Some Label"}</label>
<IconButton iconName="edit" alt="edit" />
<IconButton iconName="trash-2" alt="edit" />
```

```jsx
// ✅ GOOD: each name makes sense without the screen
<label htmlFor={id}>{label}</label>
<IconButton iconName="edit" alt={`Edit ${todo.text}`} />
<IconButton iconName="trash-2" alt={`Delete ${todo.text}`} />
```

**Why it matters:** The second "edit" is real. In `chota-wc-saga` the delete icon was copied with its neighbour's `alt`, so a screen reader offers "edit" twice and one of them deletes. A scanner only asks whether a name exists. When you pass a "missing label" finding to an agent, pass the words too.

### 3. State that is only a colour
**Mistake:** Showing the selected filter with a class, or with an attribute the element ignores.

```jsx
// ❌ BAD: both filters are announced as "button", with no difference
<a href="#" role="button" disabled={isActive}
  className={isActive ? "button primary" : "button outline"}>{label}</a>
```

```jsx
// ✅ GOOD: the class for the eye, the attribute for the tree
<button type="button" aria-pressed={isActive} onClick={onClick}
  className={isActive ? "button primary" : "button outline"}>{label}</button>
```

**Why it matters:** `disabled` means nothing on a link, so the selected filter stays clickable and unmarked. If the filter lives in the URL, keep it a link with a real `href` and use `aria-current="true"`.

### 4. A result that nobody hears
**Mistake:** Drawing the error at the top of the list and stopping there.

```jsx
// ❌ BAD: appears in red, in silence
{error && <Alert variant="error" message={error} />}
```

```jsx
// ✅ GOOD: the region is always on the page, only its content changes
<div role="alert">
  {error && <Alert variant="error" message={error} />}
</div>
```

**Why it matters:** Focus stays on the form when a save fails, so a screen reader has no reason to speak and the user believes it worked. The `chota-*` templates have this fault. `role="alert"` interrupts, so keep it for errors and use `role="status"` for "Saved" or "3 results".

## Quick Quiz

{% include quiz.html id="accessibility-1"
   question="A theme toggle is <code>&lt;h1 role=&quot;button&quot; onClick&gt;</code>. Its test finds it with <code>getByRole</code> and fires a click. What does a keyboard user get?"
   options="A|A working button, because the role makes the heading focusable;;B|Nothing: Tab never stops on it;;C|A button that answers to Enter but not to Space"
   correct="B"
   explanation="A role changes what is announced. Focus and keys come from the element or from code you write. The test passes because a synthetic click reaches any node, focusable or not." %}

{% include quiz.html id="accessibility-2"
   question="You ask an agent for an icon button that deletes a todo. Which addition to the prompt helps most?"
   options="A|A request to make it fully accessible and follow best practice;;B|The WCAG 2.2 text, pasted in full;;C|Its name, &quot;Delete&quot; plus the todo text, and where focus goes afterwards;;D|A screenshot of the finished row in both themes"
   correct="C"
   explanation="The name and the focus target are decisions, and nothing in the repository or the design holds them. A general request gives the agent nothing it can check, and the standard does not know what your button does." %}

{% include quiz.html id="accessibility-3"
   question="An axe scan of a page reports zero violations. What do you know?"
   options="A|The page meets WCAG 2.2 level AA;;B|A screen reader user can finish the task;;C|Every control can be reached with Tab;;D|The faults a scanner can detect are absent"
   correct="D"
   explanation="Axe reports nothing on a <code>div</code> with a click handler, and it accepts &quot;Some Label&quot; as a label. Keyboard use, focus and the meaning of names still need a test or a person." %}

{% include quiz.html id="accessibility-4"
   question="The selected filter button is blue and the others are outlined. What is missing?"
   options="A|<code>aria-pressed</code> on the buttons;;B|A darker blue with more contrast;;C|<code>disabled</code> on the selected button, so it cannot be pressed twice;;D|A <code>title</code> on each button"
   correct="A"
   explanation="The state exists only as a colour, so the accessibility tree does not have it. Contrast is a separate requirement. <code>disabled</code> says the control is unavailable, which is not the same as selected." %}

{% include quiz.html id="accessibility-5"
   question="Which of these lines earns its place in the rule file?"
   options="A|Consider the needs of screen reader users in every component;;B|onClick goes only on a button, an input or a link with a real href;;C|Add ARIA attributes wherever they improve the experience"
   correct="B"
   explanation="A reviewer, a lint rule or a search can say whether it was followed. The first line cannot fail, and the last one asks for more ARIA, which is where a wrong role usually comes from." %}

## References

- [Web Content Accessibility Guidelines 2.2](https://www.w3.org/TR/WCAG22/), W3C Recommendation
- [ARIA Authoring Practices: Read Me First](https://www.w3.org/WAI/ARIA/apg/practices/read-me-first/), W3C: why no ARIA is better than bad ARIA
- [The WebAIM Million](https://webaim.org/projects/million/), WebAIM, March 2026: detected errors on a million home pages, and what automated tools miss
- [CodeA11y: Making AI Coding Assistants Useful for Accessible Web Development](https://arxiv.org/abs/2502.10884), Peya Mowar and others, February 2025
- [Accessibility tests](https://storybook.js.org/docs/writing-tests/accessibility-testing), Storybook documentation
- [`dialog` element](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog), MDN
- [Element](element.html): choosing the native element is the first half of this work
- [Story](story.html): where the scan and the keyboard test can run on one component at a time
