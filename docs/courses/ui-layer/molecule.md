---
title: "Molecule: atoms with one purpose"
layout: lesson
course: ui-layer
slug: molecule
term: ui/molecule
skill: ui-molecule
practice: form-field-molecule
description: "A molecule wires atoms into one pattern, such as a form field or a search bar. It may keep a draft, and it never fetches or touches the store."
insight: "Molecules compose atoms into a functional pattern with a single purpose. A form field is a label, an input and an error message. A search bar is an input, a button and an icon. They orchestrate and never originate: data arrives as props and intent leaves as callbacks, so the same molecule works on any page that needs the pattern."
---

## The first level of composition

The term doc defines a molecule as a small group of atoms wired together to do
one job, such as a search box or a form field. The atoms do the drawing. The
molecule owns what happens between them: which label names which input, what
Enter does, and which value goes up when the user is done. It may remember what
the user is typing. It may not read the store or send a request.

The templates' example is
`templates/chota-react-redux/src/ui/molecules/AddTodoForm/AddTodoForm.component.jsx`.
It imports the `Input` and `Button` atoms, keeps the text being typed in local
state, ignores a blank submission, and calls either `onTodoAdd` or
`onTodoUpdate` depending on whether it was given a `todoValue`. It never
dispatches. The `TodoList` organism above it passes those callbacks down from
the container.

## Orchestrate, don't originate

The `ui-molecule` skill states the three principles agents most often break.
**Composition over creation**: import the atoms instead of rebuilding a styled
`<input>` inside the molecule. **Single cohesive purpose**: if it does two
distinct things, it is probably an [organism]({{ '/ui/organism.html' | relative_url }}).
**Props passthrough**: the molecule hands its atoms the props they need.

The doc's Common Mistakes are the review list:

1. **Rebuilding an atom.** A `SearchBox` with its own raw `<input>` and
   `<button>`, because the atoms were not in view. The next fix to `Input`
   leaves this box behind.
2. **Dispatching to save a layer.** An `AddTodoForm` that calls `useDispatch`
   needs a store before a story can draw it, and it can no longer save an edit.
3. **The right atoms with nothing between them.** A label, an input and an error
   side by side, with no id tying them together.
4. **Passing the DOM event up.** The container then has to know the form's
   markup. Send the value instead: `onSearch(text)`.

## Wiring is the job

What a molecule adds over its atoms is the relationship between them, and for a
form field that relationship is accessibility. Look at the Input atom that
`AddTodoForm` uses. It renders a screen-reader-only `<label>` reading
`props.name || "Some Label"`, and when no `id` is passed it generates one with
`Math.random()`, which produces a new id on every render. `AddTodoForm` passes
a `placeholder` but no `name`, so the field is announced as "Some Label". A
check that only asks "does every input have a label?" passes it.

The practice question asks for what the wiring should be. Its `FormField`
molecule generates ids that cannot collide, associates the label with the
control, lists both the hint and the error in `aria-describedby` (a
space-separated list, so neither replaces the other), and marks an invalid
control with `aria-invalid` rather than only colouring it red.

## Brief a molecule

```text
Create a FormField molecule from our library's Label and Input atoms.
Props: label, hint, error, required = false, children (the control).
No store, no fetch. Generate stable ids; hint and error both go in
aria-describedby; required is stated in text, not only with an asterisk.
```

Then check that it imports atoms rather than recreating them, has one purpose,
has no state-management imports, and that every relationship between its atoms
can be seen in the rendered markup.
