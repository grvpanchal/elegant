---
title: Element
layout: doc
slug: element
reviewed: 2026-12-24
---

# Element

> - A tagged node in the page, and the tag decides how it behaves
> - The first decision in a component, and the one a screenshot cannot show
> - A custom element starts with none of the behaviour a native one has

## Key Insight

An element is a single tagged node in a page, and its tag decides the role, focus and keyboard behaviour it has before any of your code runs. A `button` takes focus, answers Enter and Space, and submits the form around it. A `div` does none of that, however it is styled.

So choosing the element is the first architecture decision in a component. It settles how much behaviour you have to write, test and keep. It is also a decision that a design file does not contain, so an agent will guess it unless you say what the user must be able to do.

## Detailed Description

### One word, three things

The word is used for three different objects, and mixing them up causes real bugs.

| Term | What it is | Made by |
| --- | --- | --- |
| [Component](component.html) | A function or class that says what to draw | You |
| Framework element | A plain object: type, props, key | Each render |
| DOM element | The live node the user touches | The browser |

`<Button />` in JSX gives you the middle one. It has no `focus()` and no size, and React freezes it in development, because you replace a description and never edit it. Vue calls the same thing a vnode. In the rest of this doc, "element" means the last one.

### Choose by behaviour, then style

Ask what the user does with it. The answer usually names the tag.

| The user needs to | Element | You get |
| --- | --- | --- |
| Do something | `button` | Focus, Enter, Space, `disabled` |
| Go somewhere | `a` with `href` | A URL, a new tab, history |
| Fill in and send | `form` | Enter submits, validation |
| Answer before going on | modal `dialog` | Escape, focus moved in and back |
| Open and close a section | `details` | Open state, keyboard toggle |
| Pick one of a few | radio inputs sharing a `name` | Arrow keys, one tab stop |
| See things laid out | `div`, `span` | Nothing, which is correct here |

In the templates the interactive elements are chosen once, in the bottom layer. `Button` and `Input` in `src/ui/atoms` hold the control. In the `chota-*` templates it is native, in the others it comes from the kit: Ionic, shadcn/ui or Material UI. A [molecule](molecule.html) imports them and chooses only what goes around them, such as a `form` or a `ul`. A wrong tag in an [atom](atom.html) is therefore wrong on every screen.

### A role is a promise

`role="button"` changes what a screen reader announces. It adds no focus, no key handling and no form behaviour. The element now claims to be a button, and you owe the rest.

Use a role when HTML has no element for the job, such as tabs, a tree or a combobox, and then write the keyboard support as well. [Accessibility](accessibility.html) covers that work. Some pairs are ruled out altogether. ARIA in HTML lists the roles each tag may take, and `button` is not on the list for a heading.

### Nesting is part of the choice

Each element also limits what may go inside it. A `button` may not contain anything interactive. A `label` may not contain a second `label`, or any form control except its own. A `p` may not contain a `div`.

A framework builds nodes one at a time, so the browser accepts all of these on the client. The trouble comes later. The HTML parser rearranges some of them when the page is [server rendered](../server/ssr.html), and hydration then reports a mismatch. Others stay where you put them and give a control the wrong name.

### Defining your own element

Web components are the one place where you create a tag. In `chota-wc-saga` each component has a small file, such as `app-button.js`, that calls `customElements.define()`. Angular's `<app-button>` only looks similar: it is a host tag that Angular draws into, and nothing is registered with the browser.

A new tag starts empty. It has no role, takes no focus and belongs to no form until you add those things. When one misbehaves, find out which state it is in:

- **custom**: registered, and its constructor ran.
- **undefined**: the tag has a hyphen but nobody has registered it. Its content still shows, unstyled, and no error appears. A script that calls its methods must first await `customElements.whenDefined()`.
- **failed**: its constructor threw.
- **uncustomized**: an ordinary built-in element.

The CSS selector `:defined` matches the first and the last. Registering the same name twice throws `NotSupportedError`, which is how two [micro frontends](../server/mfe.html) with the same prefix can break each other.

### What an agent gets wrong here

UI tasks are usually written as pictures: "a moon icon in the header that switches the theme". All seven `chota-*` templates contain a result of that kind: the toggle is an `h1` with `role="button"` and a click handler. It looks right and works with a mouse.

The test in `chota-react-redux` cannot notice. `getByRole('button')` accepts the role, and `fireEvent.click` never touches the keyboard. Press Tab in the running app and focus goes straight past the toggle. One more clause in the task would point to the right tag: "and works with the keyboard".

## Code Examples

### Basic Example: A form made of native elements

`AddTodoForm` has no key handler, yet Enter adds the todo.

```jsx
// templates/chota-react-rtk/src/ui/molecules/AddTodoForm/AddTodoForm.component.jsx
// ...
import Input from "../../atoms/Input/Input.component";
import Button from "../../atoms/Button/Button.component";

const AddTodoForm = ({
  // ...
}) => {
  // ...
  return (
    <div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!inputValue.trim()) {
            return;
          }
          // ...
          setInputValue('');
        }}
      >
        <div className="grouped">
          <Input className="" value={inputValue} disabled={isLoading} placeholder={placeholder} onChange={handleChange} />
          <Button className={`button ${variant}`} isLoading={isLoading} type="submit">
            {label}
          </Button>
        </div>
      </form>
    </div>
  );
};
```

Three choices do the work: a real `form`, a real `input`, and a button whose type is `submit`. The browser connects them, so a click and the Enter key arrive at the same `onSubmit`. Change the `form` to a `div` and you need a click handler, a key handler and a test for each.

### Practical Example: The three objects behind one button

```jsx
// The component: a function you wrote
function SaveButton({ onSave }) {
  return <button type="button" onClick={onSave}>Save</button>;
}

// The framework element: a description
const element = <SaveButton onSave={save} />;
element.type;   // SaveButton, the function itself
element.props;  // { onSave: save }
element.focus;  // undefined, because this is only a description

createRoot(container).render(element);

// Later, for example in a click handler: the DOM element React has drawn
const node = container.querySelector("button");
node.focus();   // works: node is an HTMLButtonElement
```

Inside a component you reach the third object with a ref, not a query. [DOM](dom.html) explains when that is justified.

### Advanced Example: A custom element that joins a form

A `button` inside a shadow root cannot see a `form` outside it. Stencil's `app-button` asks the browser for that connection.

```tsx
// templates/stencil-wc-saga/src/ui/atoms/Button/Button.component.tsx
// ...
@Component({
  tag: 'app-button',
  styleUrl: 'Button.style.css',
  shadow: true,
  formAssociated: true,
})
export class AppButton {
  @AttachInternals() internals: ElementInternals;

  @Prop() variant: ButtonVariant = 'solid';
  @Prop() type: ButtonType = 'button';
  @Prop() isLoading = false;

  private handleClick = () => {
    if (this.type === 'submit') this.internals.form?.requestSubmit();
  };
  // ...
}
```

`formAssociated` lets the tag belong to a form, and `internals.form` finds it. `Input` in the same template does this for the Enter key.

`chota-wc-saga` shows what happens without it. Its `Button` draws `<button type="button">` in its own shadow root, so `type="submit"` on the tag has no effect. `AddTodoForm` makes up for that by listening for the click as well. Enter in the field still does nothing.

## Context Engineering

For this term the missing context is rarely a file. It is the behaviour, which the person who wrote the task knew and did not write down.

### What the agent needs to see

| Context | Why it earns its place |
| --- | --- |
| The behaviour, in the task | "Enter adds it, Escape cancels" points to one element. "A rounded box" points to none |
| `src/ui/atoms/Button/` and `Input/` | The native control is already chosen there, so the agent imports it |
| `AddTodoForm.component.jsx` | Shows `form` and `submit` doing the work without key handlers |
| `Button.component.tsx` in `stencil-wc-saga` | Web components only: how a custom tag joins a form |
| [`ui-element`](/skills/ui-element/SKILL.md) skill | The order of choice, for files under `ui/` |

**Leave out** ARIA widget examples until a native element is ruled out. They show how to build a button or a dialog from a `div`, and an agent that sees one will follow it. Keep `SiteHeader` from the `chota-*` templates out as well, until its toggle is a real button.

### A rule worth writing down

```markdown
## Elements (src/ui)
- Choose the tag before the class names, and name it in the plan.
- Action: button. Navigation: a with href. Fields: form.
  Modal: dialog opened with showModal() or command="show-modal".
- No role="button", role="link" or role="dialog" on another element.
- No click handler on div, span, li, p or a heading.
- Nothing interactive inside a button or a link. A label holds one field.
- chota-wc-saga: import app-<name>.js, the file that calls define().
- A custom element that wraps a form control sets formAssociated,
  and one of its tests presses Enter.
```

### How to check the result

- **Borrowed roles.** This prints two lines in each `chota-*` template, the theme toggle and the `Link` atom, and nothing in `stencil-wc-saga`. Both lines are defects, so a change must never add a third:

  ```bash
  grep -rn 'role="button"' src/ui --include='*.component.*' --exclude='*.spec.*'
  ```

- **Keyboard.** Reach the control with Tab. A button must then answer both Enter and Space. In a test, use `user.tab()` and `user.keyboard('{Enter}')` from user-event. `fireEvent.click` passes on any element.
- **Forms in web components.** In `stencil-wc-saga`, `npx vitest run src/ui/atoms/Button src/ui/molecules/AddTodoForm` runs 9 tests in Chromium and all pass. One is "adds on Enter".
- **Unregistered tags.** In a web component project, `document.querySelectorAll(':not(:defined)')` in the console should be empty. It does not look inside shadow roots.

## Common Mistakes

### 1. Adding the role and stopping there
**Mistake:** Picking a tag for its size, then naming it a button.

```jsx
// ❌ BAD: templates/chota-react-redux/src/ui/organisms/SiteHeader/SiteHeader.component.jsx
<h1 role="button" onClick={() => onThemeChangeClick()} className="text-right pointer">{theme === "dark" ? "☀️" : "🌙"}</h1>
```

```jsx
// ✅ GOOD: the tag brings focus and keys, the label says what it does
<button
  type="button"
  className="text-right pointer"
  aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
  onClick={() => onThemeChangeClick()}
>
  {theme === "dark" ? "☀️" : "🌙"}
</button>
```

**Why it matters:** With the `h1`, a keyboard user cannot change the theme at all, and the control's accessible name is a moon emoji. The role also hides the fault from any test that finds elements by role.

### 2. Rebuilding a dialog from divs
**Mistake:** Writing the overlay, the Escape listener and the focus handling by hand.

```jsx
// ❌ BAD: and focus can still leave it, and never returns to the trigger
function ConfirmDelete({ onClose, onConfirm }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="overlay" onClick={onClose}>
      <div role="dialog" aria-modal="true">
        <h2>Delete this todo?</h2>
        <button onClick={onClose}>Cancel</button>
        <button onClick={onConfirm}>Delete</button>
      </div>
    </div>
  );
}
```

```html
<!-- ✅ GOOD: opens, holds focus, closes on Escape and gives focus back -->
<button type="button" commandfor="confirm" command="show-modal">Delete…</button>

<dialog id="confirm" aria-labelledby="confirm-title">
  <h2 id="confirm-title">Delete this todo?</h2>
  <form method="dialog">
    <button value="cancel">Cancel</button>
    <button value="delete">Delete</button>
  </form>
</dialog>
```

**Why it matters:** Every line of the first version is yours to maintain, and `aria-modal` does not stop Tab from reaching the page behind. In the second, the only script left is a `close` listener that reads `returnValue`.

The `command` attributes have worked in all major browsers since December 2025. For older ones, call `showModal()` in a click handler and keep the `dialog`.

### 3. Putting buttons inside a label
**Mistake:** Wrapping a whole row in the `label` because it is the handiest box.

```jsx
// ❌ BAD: templates/chota-react-redux/src/ui/atoms/TodoItem/TodoItem.component.jsx
<label htmlFor={`checkbox${id}`}>
  <Input
    // ...
  />
  {text}
  <span className="icon-buttons">
    <IconButton
      // ...
    />
  </span>
</label>
```

```jsx
// ✅ GOOD: the label holds the field and its text, the buttons sit beside it
<li className="todo-item">
  <label>
    <input type="checkbox" checked={completed} onChange={onToggleClick} />
    {text}
  </label>
  <span className="icon-buttons">
    <IconButton alt={`edit ${text}`} iconName="edit" onClick={onEditClick} />
    <IconButton alt={`remove ${text}`} iconName="trash-2" onClick={onDeleteClick} />
  </span>
</li>
```

**Why it matters:** A label's whole content becomes the field's name. In Chromium the first checkbox is called "checkbox Buy milk edit remove". The leading "checkbox" is a second, hidden label that `Input` adds itself. React prints no warning, because it only reports nesting that the HTML parser would rearrange.

### 4. Importing the component but not the tag
**Mistake:** In `chota-wc-saga`, importing the file that has the markup in it.

```js
// ❌ BAD: draws the word "Save", with no button and no error
import "../../atoms/Button/Button.component";

html`<app-button>Save</app-button>`;
```

```js
// ✅ GOOD: this file calls customElements.define('app-button', ...)
import "../../atoms/Button/app-button";

html`<app-button>Save</app-button>`;
```

**Why it matters:** The browser treats an unknown hyphenated tag as one that may be registered later, so it stays quiet. In the React templates `Button.component` is the right import, which makes this an easy slip when an agent ports code from one to the other.

## Quick Quiz

{% include quiz.html id="element-1"
   question="A design shows three filter chips. One is always selected, and arrow keys should move between them. What do you build it from?"
   options="A|Three <code>div</code> elements with <code>role=&quot;radio&quot;</code> and a key handler;;B|Radio inputs in a <code>fieldset</code>, styled as chips;;C|Three links with <code>href=&quot;#&quot;</code>"
   correct="B"
   explanation="Radio inputs that share a <code>name</code> already allow one choice, move with the arrow keys and share one tab stop. The look is CSS. The first option can be made to work, but you write and test all of that yourself." %}

{% include quiz.html id="element-2"
   question="A theme toggle is an <code>h1</code> with <code>role=&quot;button&quot;</code>. Its test finds it with getByRole and clicks it, and passes. What is still broken?"
   options="A|Nothing, the role makes it a button;;B|Screen readers announce it as a heading;;C|The click handler runs twice;;D|Nobody can reach it with Tab"
   correct="D"
   explanation="The role changes the announcement and adds no focus or key handling. A test that clicks cannot notice, so use one that tabs to the control and presses Enter." %}

{% include quiz.html id="element-3"
   question="You want an agent to build a confirmation step. Which line adds the most to the task?"
   options="A|Escape cancels, and focus returns to the button that opened it;;B|Match the attached screenshot, including the shadow and the rounded corners;;C|Add <code>role=&quot;dialog&quot;</code> and <code>aria-modal</code> so that it is accessible;;D|Follow our usual code style"
   correct="A"
   explanation="That behaviour is what a native <code>dialog</code> does, so it points straight at the element. Naming the role instead invites a <code>div</code> with the role on it." %}

{% include quiz.html id="element-4"
   question="<code>&lt;app-badge&gt;New&lt;/app-badge&gt;</code> shows the plain word New. There is no styling and the console is clean. What do you check first?"
   options="A|Whether its stylesheet has a syntax error;;B|Whether the tag matches <code>:defined</code>;;C|Whether its constructor threw"
   correct="B"
   explanation="An unregistered tag shows its content and reports nothing. The usual cause is a missing import of the file that calls <code>define()</code>. A constructor that throws does leave an error in the console." %}

{% include quiz.html id="element-5"
   question="An <code>app-button</code> draws a native button in its shadow root. With <code>type=&quot;submit&quot;</code> on the tag, it does not submit the form around it. Why?"
   options="A|Custom elements cannot be used in forms;;B|The form needs a <code>name</code> attribute;;C|The inner button has no form, because it cannot see out of the shadow root;;D|The click event stops at the shadow root"
   correct="C"
   explanation="A form control only finds a form in its own tree. Set <code>formAssociated</code> on the custom element and call <code>requestSubmit()</code> through its internals, as the Stencil template does. The click itself does cross the boundary." %}

## References

- [Custom elements](https://html.spec.whatwg.org/multipage/custom-elements.html) and [content models](https://html.spec.whatwg.org/multipage/dom.html#content-models), HTML Standard
- [ARIA in HTML](https://www.w3.org/TR/html-aria/), W3C Recommendation, August 2026: which roles each element has, and which it may be given
- [Introducing command and commandfor](https://developer.chrome.com/blog/command-and-commandfor), Keith Cirkel, March 2025: opening a dialog or popover from a button without script
- [ElementInternals](https://developer.mozilla.org/en-US/docs/Web/API/ElementInternals), MDN: how a custom element takes part in forms and accessibility
- [createElement](https://react.dev/reference/react/createElement), React documentation: what a React element is, and why it is immutable
- [Component](component.html): the boundary you draw around elements
- [DOM](dom.html): the tree those elements live in, and when to touch it directly
