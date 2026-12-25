---
title: Molecule
layout: doc
slug: molecule
reviewed: 2026-12-24
---
# Molecule

> - Atoms wired together to do one job that you can name without "and"
> - It may keep a draft in local state, and it never touches the store
> - Show an agent the atoms first, or it will write its own input and button

## Key Insight

A molecule is a small group of atoms wired together to do one job, such as a search box, a form field or a form that adds a todo. The atoms do the drawing. The molecule owns what happens between them: which label names which input, what Enter does, and which value goes up when the user is done.

It may remember what the user is typing. It may not read the store or send a request. When you review a generated molecule, look at the connections before the parts. A form can use every atom correctly and still have a field with no name and an Enter key that does nothing.

## Detailed Description

Brad Frost's own example is a search form made from a label, an input and a button. What matters is what changes when they meet: "The label atom now defines the input atom. Clicking the button atom now submits the form." Neither sentence is about one [atom](atom.html). Both describe a connection.

### The connections are the work

A form molecule usually has four of them:

- **Name.** The label points at the input, and an error message is tied to the same input.
- **Submit.** Enter and the button do the same thing.
- **Lock.** While `isLoading` is true, the form cannot be sent a second time.
- **Message.** One call such as `onTodoAdd(text)` goes up, in place of the raw change and click events.

The templates show what a missing connection costs. The React `Input` draws a hidden label from its `name` prop. `AddTodoForm` passes a placeholder and no `name`, so a screen reader announces the fallback, "Some Label". In the Lit version the native input sits in its own shadow root and cannot find the form around it, so pressing Enter does nothing.

The Stencil `Input` repairs the second fault by finding its form through `ElementInternals`. Each atom works alone, so faults like these only show once the molecule puts them together. Test for them there.

### Where the boundary sits

A molecule lives in `src/ui/molecules/<Name>/`.

- **It may use** atoms, its own stylesheet and type file, and helpers from `src/utils`.
- **It may not use** anything from `src/state`, `src/containers` or `ui/organisms`. Data and callbacks reach it as [props](props.html), passed down by the [organism](organism.html) that renders it.
- **It may hold another molecule** when the inner one has a job of its own. No template has needed that yet. Keep it to one level.

### Atom, molecule or organism?

Say the job in one sentence. `AddTodoForm` captures one line of text. `FilterGroup` picks one filter. If the sentence needs an "and", as in "searches and sorts and filters", you have three molecules inside an organism.

Store access does not decide the level. The organisms in the templates have none either, because only a [container](../server/container.html) does. Reuse does not decide it on its own: a group used once is still worth a molecule when its wiring needs a test. Two atoms that merely sit next to each other are layout, and can stay where they are.

The folders are not a perfect guide. `TodoItem` is a checkbox with an edit and a delete button, and every template files it under `atoms`. By the test above it is a molecule. Tell an agent about an exception like this, or it will copy the placement.

### The draft is the only data it owns

Nobody else needs a half-typed todo, so `AddTodoForm` keeps it in local state. Lift it only when another component must read the text while it is being typed, such as a live list of results. The molecule then takes `value` and `onChange` instead.

That draft hides two decisions:

- **When it resets.** The React version copies `todoValue` into state with an effect. If two todos have the same text, switching between them changes nothing, and the first one's edits stay in the box. In new code, give the form a [`key`](https://react.dev/learn/you-might-not-need-an-effect#resetting-all-state-when-a-prop-changes) with the todo's id, and React starts a fresh draft.
- **When it clears.** Every template empties the field on submit, before the request has answered. If the request fails, the text is gone. Where that would hurt, keep the draft until the save is confirmed, and write that in the task.

### Validate what the molecule can see

A molecule can see that the field is blank or that a date is not a date. It cannot see that the todo is already on the list. Handing it the whole list so that it can look turns a form into a feature. That rule belongs in the state layer or on the server, and the answer comes back as a prop such as `error`. [Forms](../server/forms.html) covers the server half.

### What an agent gets wrong here

A molecule looks small enough to write without opening another file. So an agent writes its own `<input>` and `<button>`, or it uses your atoms and guesses their events. The same `Input` atom reports a change in five ways across the templates:

| Template | Listen with | You receive |
| --- | --- | --- |
| React | `onChange` | the DOM event |
| Angular | `(onChange)` | the text |
| Vue | `@onInput` | the DOM event |
| Lit | `@onChange` | the DOM event, in `detail` |
| Stencil | `onValueChange` | the text, in `detail` |

A wrong guess rarely throws. In Vue, `@onChange` on this atom is never called, so the draft stays empty, the blank check stops the submit, and the button seems dead.

## Code Examples

### Basic Example: AddTodoForm molecule across frameworks

One `Input`, one `Button` and a draft. The same form adds a todo or saves an edited one, depending on whether it was given a `todoValue`.

{::nomarkdown}<div class="code-tabs">{:/}

React
```jsx
// templates/chota-react-rtk/src/ui/molecules/AddTodoForm/AddTodoForm.component.jsx
import React, { useEffect, useState } from "react";
import Input from "../../atoms/Input/Input.component";
import Button from "../../atoms/Button/Button.component";

const AddTodoForm = ({
  buttonInfo = { label: 'Add', variant: 'primary' },
  placeholder,
  isLoading,
  onTodoAdd,
  onTodoUpdate,
  todoValue,
}) => {
  const [inputValue, setInputValue] = useState(todoValue || '');
  const { label, variant } = buttonInfo;

  const handleChange = (e) => {
    const { value } = e.target;
    setInputValue(value);
  };

  useEffect(() => setInputValue(todoValue), [todoValue]);

  return (
    <div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!inputValue.trim()) {
            return;
          }
          if(todoValue) {
            onTodoUpdate(inputValue);
          } else {
            onTodoAdd(inputValue);
          }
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

export default AddTodoForm;
```

Angular
```ts
// templates/chota-angular-ngrx/src/ui/molecules/AddTodoForm/AddTodoForm.component.ts
import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import InputComponent from '../../atoms/Input/Input.component';
import ButtonComponent from '../../atoms/Button/Button.component';

@Component({
  selector: 'app-add-todo-form',
  standalone: true,
  imports: [InputComponent, ButtonComponent],
  templateUrl: './AddTodoForm.component.html',
  styleUrls: ['./AddTodoForm.style.css'],
})
export default class AddTodoFormComponent implements OnChanges {
  @Input() buttonInfo = { variant: 'primary', label: 'Add' };
  @Input() placeholder = 'Add your task';
  @Input() isLoading = false;
  @Input() todoValue = '';

  @Output() onTodoAdd = new EventEmitter<string>();
  @Output() onTodoUpdate = new EventEmitter<string>();

  inputValue = '';

  get buttonClasses() {
    return `button ${this.buttonInfo.variant}`;
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['todoValue']) {
      this.inputValue = changes['todoValue'].currentValue || '';
    }
  }

  onSubmit(e: Event) {
    e.preventDefault();
    const trimmed = this.inputValue.trim();
    if (!trimmed) return;
    if (this.todoValue) {
      this.onTodoUpdate.emit(trimmed);
    } else {
      this.onTodoAdd.emit(trimmed);
    }
    this.inputValue = '';
  }

  handleChange(value: string) {
    this.inputValue = value;
  }
}
```

{% raw %}
```html
<!-- AddTodoForm.component.html -->
<div>
  <form (submit)="onSubmit($event)" class="add-todo-form">
    <div class="grouped">
      <app-input
        [value]="inputValue"
        [disabled]="isLoading"
        [placeholder]="placeholder"
        (onChange)="handleChange($event)"
      ></app-input>
      <app-button [classes]="buttonClasses" [isLoading]="isLoading" type="submit">
        {{ buttonInfo.label }}
      </app-button>
    </div>
  </form>
</div>
```
{% endraw %}

Vue
{% raw %}
```vue
<!-- templates/chota-vue-pinia/src/ui/molecules/AddTodoForm/AddTodoForm.component.vue -->
<template>
  <div>
    <form @submit="onSubmit">
      <div class="grouped">
        <Input :value="inputValue" :disabled="isLoading" :placeholder="placeholder" @onInput="handleChange" />
        <Button :class="getButtonClass()" :isLoading="isLoading" type="submit">
          {{ label }}
        </Button>
      </div>
    </form>
  </div>
</template>
<script>
import { defineComponent } from 'vue'
import Input from '../../atoms/Input/Input.component.vue';
import Button from '../../atoms/Button/Button.component.vue';

export default defineComponent({
  components: { Input, Button },
  props: ['buttonInfo', 'placeholder', 'isLoading', 'onTodoAdd', 'onTodoUpdate', 'todoValue'],
  data() {
    return {
      label: 'Add',
      variant: 'primary',
      inputValue: '',
    };
  },
  watch: {
    todoValue() {
      this.inputValue = this.todoValue;
    },
    buttonInfo() {
      this.label = this.buttonInfo.label;
      this.variant = this.buttonInfo.variant
    }
  },
  methods: {
    getButtonClass() {
      return `button ${this.variant}`;
    },
    onSubmit(e) {
      e.preventDefault();
      if (!this.inputValue.trim()) {
        return;
      }
      if (this.todoValue) {
        this.$emit('onTodoUpdate', this.inputValue);
      } else {
        this.$emit('onTodoAdd', this.inputValue);
      }
      this.inputValue = '';
    },
    handleChange(e) {
      const { value } = e.target;
      this.inputValue = value;
    }
  },
})
</script>
```
{% endraw %}

Web Components
```js
// templates/chota-wc-saga/src/ui/molecules/AddTodoForm/AddTodoForm.component.js
import { html, useEffect, useState } from "haunted";
import useComputedStyles from "../../../utils/theme/hooks/useComputedStyles";

import style from './AddTodoForm.style';
import "../../atoms/Input/app-input";
import "../../atoms/Button/app-button";
import emit from "../../../utils/events/emit";

function AddTodoForm({ buttonInfo, placeholder, isLoading, todoValue }) {
  useComputedStyles(this, [style]);
  const [inputValue, setInputValue] = useState(todoValue || '');
  const { label, variant } = buttonInfo;

  const handleChange = (e) => {
    const { value } = e.target;
    setInputValue(value);
  };

  useEffect(() => setInputValue(todoValue), [todoValue]);

  const handleFormSubmit = (e) => {
    if(e && e.preventDefault) e.preventDefault();
    if (!inputValue.trim()) {
      return;
    }
    if(todoValue) {
      emit(this, 'onTodoUpdate', inputValue);
    } else {
      emit(this, 'onTodoAdd', inputValue);
    }
    setInputValue('');
  }

  return html`
    <div>
      <form
        @submit=${handleFormSubmit}
      >
        <div class="grouped">
          <app-input .value=${inputValue} .disabled=${isLoading} .placeholder=${placeholder} @onChange=${(e) => handleChange(e.detail)} ></app-input>
          <app-button .classes=${`button ${variant}`} .isLoading=${isLoading} type="submit" @onClick=${() => handleFormSubmit(this)}>
            ${label}
          </app-button>
        </div>
      </form>
    </div>
  `;
};

export default AddTodoForm;
```

{::nomarkdown}</div>{:/}

Follow one todo through any of them. The atom reports a change, the molecule stores the text, the form is submitted, and a plain string goes up. Three details differ:

- **Spaces.** Angular sends the trimmed text. The others check the trimmed text and send what was typed. Decide which one your contract promises.
- **An empty draft.** `todoValue` must be a string. `TodoList` passes `""` when nothing is being edited. Leave the prop out in React or Lit and the effect sets the draft to `undefined`, so an empty submit throws.
- **The button.** In React, Angular and Vue, `type="submit"` is enough. Lit has to listen for the click as well, because its native button is hidden from the form in the same way as its input.

### Practical Example: TodoItems, a molecule with no state

`TodoItems` repeats one component and adds what a single item cannot know: which todo was clicked, and what to show when there are none.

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
  ) : (
    <p className="text-center empty-text">Nothing to display here. Carry on.</p>
  );
};

TodoItems.propTypes = propTypes

export default TodoItems;
```

`TodoItem` only reports that its delete button was pressed. `TodoItems` turns that into `onDeleteClick(todo.id)`. The empty message is here because it is a fact about the list the component was given. Loading and error are facts about the request, so the `TodoList` organism draws those.

## Context Engineering

The task for a molecule is mostly an interface: one job, the values that come in and the call that goes out. Write that line yourself. What the agent must read is the layer below.

### What the agent needs to see

| Context | Why it earns its place |
| --- | --- |
| The atoms it will use, such as `src/ui/atoms/Input/` and `Button/` | Their real props and event names, which it will otherwise guess |
| `src/ui/molecules/AddTodoForm/` | A finished sibling: draft, submit, story and test |
| [`ui-molecule`](/skills/ui-molecule/SKILL.md) skill | The boundary, loaded only when a file under `molecules/` is open |
| The call you want to write: `<SearchBox onSearch={(text) => …} />` | Fixes the contract before there is anything behind it |

**Leave out** the container, the actions and the API client. With `todo.actions.js` open, the shortest way to finish `AddTodoForm` is a `dispatch` inside it. Leave out the organism too. Its `events` object names every action in the section, which invites passing the whole object down.

### A rule worth writing down

```markdown
## Molecules (src/ui/molecules)
- One job, described without "and". More jobs make an organism.
- Import UI from atoms/, plus at most one level of molecules/.
- Never import from state/, containers/ or organisms/. Types are fine.
- No raw input, button, select, textarea or a. Extend the atom instead.
- Local state is for the draft or an open/closed flag, nothing else.
- Callbacks carry a value: onTodoAdd(text). Never pass the DOM event up.
- Check blank and format here. Duplicates and limits belong in state/.
- Test Enter, the button, a blank submit and the field's accessible name.
```

### How to check the result

- **Imports.** This prints nothing in seven of the eight templates. In `stencil-wc-saga` it prints two lines, and both import a type:

  ```bash
  grep -rnE "(state|containers|organisms)/" src/ui/molecules \
    --include='*.component.*' --exclude='*.spec.*'
  ```

- **Rebuilt atoms.** `grep -rnE "<(input|button|select|textarea|a)\b" src/ui/molecules --include='*.component.*'` prints nothing in any template. A line means that an atom was copied, or that one is missing.
- **Behaviour.** `npx vitest run src/ui/molecules` in `stencil-wc-saga` runs 10 tests in 3 files in a real Chromium, and all pass. One types a todo and presses Enter. Another submits only spaces and expects no call. Ask for both with every form.
- **Name.** Find the field in the test with `getByRole('textbox', { name: 'New task' })`. It fails when the label is not connected, which a snapshot will not tell you.

## Common Mistakes

### 1. Rebuilding an atom inside the molecule
**Mistake:** Writing a new input and button because the existing ones were not in view.

```jsx
// ❌ BAD: the app now has a second input and a second button
const SearchBox = ({ onSearch }) => {
  const [text, setText] = useState("");
  const submit = (e) => { e.preventDefault(); onSearch(text); };
  return (
    <form onSubmit={submit}>
      <input className="search-input" value={text} onChange={(e) => setText(e.target.value)} />
      <button className="search-btn">Search</button>
    </form>
  );
};
```

```jsx
// ✅ GOOD: the same form, drawn by the atoms
const SearchBox = ({ onSearch }) => {
  const [text, setText] = useState("");
  const submit = (e) => { e.preventDefault(); onSearch(text); };
  return (
    <form onSubmit={submit}>
      <Input name="Search" value={text} onChange={(e) => setText(e.target.value)} />
      <Button className="button primary" type="submit">Search</Button>
    </form>
  );
};
```

**Why it matters:** The two look alike on the day they are written. Then someone fixes the focus ring in `Input`, and this box is left behind. If the atom lacks something, change the atom.

### 2. Dispatching from the molecule to save a layer
**Mistake:** Skipping the organism and the container because passing a callback through them feels like ceremony.

```jsx
// ❌ BAD: this form can only ever create todos in this store
const AddTodoForm = () => {
  const dispatch = useDispatch();
  const isLoading = useSelector((state) => state.todo.isActionLoading);
  const save = (text) => dispatch(createTodo(text));
  // ...
};
```

```jsx
// ✅ GOOD: the caller decides what "add" means
const AddTodoForm = ({ isLoading, onTodoAdd }) => {
  const save = (text) => onTodoAdd(text);
  // ...
};
```

**Why it matters:** The story and the test now need a store before they can draw an input. The same form can no longer save an edit, because its one action is fixed inside.

### 3. The right atoms with nothing between them
**Mistake:** Placing a label, an input and an error next to each other and calling it a form field.

```jsx
// ❌ BAD: three correct atoms, no relationship
const FormField = ({ label, error, ...input }) => (
  <div className="field">
    <Label>{label}</Label>
    <Input {...input} />
    {error && <ErrorText>{error}</ErrorText>}
  </div>
);
```

```jsx
// ✅ GOOD: one id ties the label and the error to the input
const FormField = ({ label, error, ...input }) => {
  const id = useId();
  const errorId = error ? `${id}-error` : undefined;
  return (
    <div className="field">
      <Label htmlFor={id}>{label}</Label>
      <Input {...input} id={id} aria-invalid={Boolean(error)} aria-describedby={errorId} />
      {error && <ErrorText id={errorId}>{error}</ErrorText>}
    </div>
  );
};
```

**Why it matters:** Both versions give the same screenshot. In the first, a click on the label does nothing and the error is never announced with the field. No atom can fix that, because no atom can see the other two. The React templates' `Input` also draws a hidden label of its own, so take that out first, or the field has two. Practise it in [Build an accessible form field](../practice/form-field-molecule.html).

### 4. Passing the DOM event up
**Mistake:** Forwarding `onSubmit` and leaving the caller to dig out the value.

```jsx
// ❌ BAD: the container has to know the form's markup
<form onSubmit={onSearch}>{/* ... */}</form>
// in the container
const onSearch = (e) => dispatch(search(e.target.elements[0].value));
```

```jsx
// ✅ GOOD: the molecule sends the value
<form onSubmit={(e) => { e.preventDefault(); onSearch(text.trim()); }}>{/* ... */}</form>
// in the container
const onSearch = (text) => dispatch(search(text));
```

**Why it matters:** Put a clear button before the input and the first version searches for nothing. It also forgets `preventDefault`, so the page reloads. A string in the contract keeps the markup free to change.

## Quick Quiz

{% include quiz.html id="molecule-1"
   question="A generated <code>ListToolbar</code> searches, sorts and filters a list. It takes three callbacks and has no store access. What should you ask for?"
   options="A|Nothing. It has no store access, so it is a proper molecule;;B|A container, because it changes what the list shows;;C|An organism that holds three molecules"
   correct="C"
   explanation="Searching, sorting and filtering are three jobs, and each can be a molecule. Store access does not separate the levels: organisms in the templates have none either." %}

{% include quiz.html id="molecule-2"
   question="A search box keeps the text being typed in <code>useState</code>. When does that text have to move out of the molecule?"
   options="A|Straight away, because molecules hold no state;;B|When another component must read it while the user types;;C|When the form gets a second button;;D|When the form is submitted"
   correct="B"
   explanation="A draft that nobody else reads belongs where it is typed. A live result list is a second reader, so the text is lifted and the molecule takes <code>value</code> and <code>onChange</code>. On submit only the finished value goes up." %}

{% include quiz.html id="molecule-3"
   question="A todo must be refused when the same text is already on the list. Where does that check go?"
   options="A|In the Input atom;;B|In the molecule, which should receive the full list as a prop for this;;C|In the story;;D|In the state layer or on the server"
   correct="D"
   explanation="The molecule can check what it can see, such as a blank field. Only the layer that owns the list can say whether the text is a duplicate, and the answer returns as an <code>error</code> prop." %}

{% include quiz.html id="molecule-4"
   question="An agent delivers a search box with its own styled <code>&lt;input&gt;</code>. Which file was most likely missing from its context?"
   options="A|The Input atom;;B|The search reducer;;C|The page that will show the search box;;D|The API client"
   correct="A"
   explanation="It could not compose a part it had not seen. The other three describe layers a molecule must not know about, and each would have suggested a dependency that does not belong here." %}

{% include quiz.html id="molecule-5"
   question="Every atom in a generated <code>FormField</code> passes its own tests. Which check tells you the most about the molecule?"
   options="A|A screenshot compared with the design;;B|Finding the input by role and label text;;C|A count of the props it accepts and passes on"
   correct="B"
   explanation="That lookup succeeds only when the label is tied to the input, and the tie is what the molecule adds. A screenshot is the same with or without it." %}

## References

- [Atomic Design, chapter 2: Molecules](https://atomicdesign.bradfrost.com/chapter-2/#molecules), Brad Frost: the search form quoted above
- [New Components: Field, Input Group and Button Group](https://ui.shadcn.com/docs/changelog/2025-10-new-components), shadcn/ui, October 2025: a current library naming the same small groups
- [Resetting all state when a prop changes](https://react.dev/learn/you-might-not-need-an-effect#resetting-all-state-when-a-prop-changes), React documentation: why a `key` beats an effect
- [Forms tutorial: User notifications](https://www.w3.org/WAI/tutorials/forms/notifications/), W3C WAI: tying an error to its field
- [ElementInternals: form](https://developer.mozilla.org/en-US/docs/Web/API/ElementInternals/form), MDN: how a control in a shadow root finds its form
- [Atom](atom.html): the parts, and the rule they follow
- [Organism](organism.html): the section that places molecules and draws loading and errors
