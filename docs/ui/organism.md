---
title: Organism
layout: doc
slug: organism
reviewed: 2026-12-24
---

# Organism

> - A whole section that people name: the header, the todo list, the product grid
> - Two props from its container: the data, and an `events` object of callbacks
> - Draws every state of the section: loading, failed, empty and ready

## Key Insight

An organism is a complete section of the screen, such as a header or a todo list, that draws every state it can be in from props. It is where atoms and molecules add up to something a user would name. It does not know where its data comes from. A [container](../server/container.html) hands it the data and a set of callbacks, and the organism decides what to show.

That makes it the largest piece of real interface you can give an agent and still check without running the app. It is also where the store leaks in most easily, because requests name the section and never mention the container.

## Detailed Description

### What makes a section an organism

Brad Frost builds organisms from molecules, atoms and other organisms, and calls them distinct sections of an interface. Size does not decide it: `SiteHeader` in the `chota-react-*` templates is 18 lines long. Two questions do, and one yes is enough:

- **Would someone ask for a change to it by name?** "Move the filters above the list" is a sentence about an organism.
- **Must it say something when its data is missing?** A [molecule](molecule.html) does one job with the values it was given. An organism has to choose between a skeleton, an error and a result.

If it arranges several such sections, it has become a [template](template.html) or a [page](../server/page.html).

Do not argue long about molecule or organism. The dependency rule is the same for both, so a wrong label costs you a file move. Confusing an organism with a container is the expensive mistake.

### Where it sits

An organism lives in `src/ui/organisms/<Name>/`. In the templates, one container renders it, and the page places that container in a layout.

- **It may use** molecules, atoms, skeletons, other organisms and its own stylesheet. In the typed templates its types are its own too, in the component file or a `.type.ts` file beside it.
- **It may not use** the store, the API client or anything in `containers/`.

It arranges its own children, and the template decides where the section goes. So it sets no page width and no column. If its children must rearrange when space is short, a container query is a better fit than a media query, because the same section may end up in a sidebar. See [Responsive Web Design](rwd.html).

### Two props: data and events

`TodoList` takes `{ todoData, events }`, and the other organisms follow the same form. There are two ways to fill the data prop, and the templates use both:

- **Pass the slice.** `TodoListContainer` hands over the todo slice with its items filtered. It is little work, and the organism now depends on names such as `currentTodoItem`.
- **Build an object for the section.** `SiteHeaderContainer` makes `{ brandName, theme }`. The header never learns that the name is stored as `config.name`.

Pass the slice when it exists for this section alone. Build an object when several sections share the slice, or when the data has the shape of an API response.

`events` holds callbacks named after what the user did. Grouping them keeps the signature at two props, however much the section can do. Each should be called with plain values, not with a DOM event. The Lit template is the exception: its container receives a `CustomEvent` and reads `e.detail`. The payloads are easy to get wrong. `TodoItems` passes the whole todo to `onToggleClick` and only the id to `onDeleteClick`, and nothing in the React templates writes that down.

### The section stays, its content changes

`TodoList` never swaps itself for a spinner or an error page. Each state changes one part:

| State | The form | Below it |
| --- | --- | --- |
| Loading | stays | three skeletons |
| Failed | stays, with an alert above | the items it still has |
| Empty | stays | one sentence |
| Ready | stays | the todos |

So a failed request never removes the control that starts the next one. The items stay under the alert because `error` also reports a failed save, and then the list is still good. If `error` can only mean that the load failed, show it in place of the list.

Empty is the awkward state. In the templates the empty text lives in the `TodoItems` molecule, which cannot know that a request failed. Open the `Error` story and you read "Unable to load contents", and then "Nothing to display here. Carry on." Only the organism holds `error` and `todoItems` together, so only the organism can tell "there is nothing" from "we do not know". Make that choice here.

### What state may live here

The organisms in the templates keep none. Display state is fine, for example whether a menu is open. For anything else, ask whether something outside the section changes with it. The selected filter looks like it belongs to `TodoFilters`, but it decides what `TodoList` shows, so it lives in the [store](../state/store.html).

### What an agent gets wrong here, and why

"Show how many todos are left in the header" names an organism. The agent opens `SiteHeader`, finds no count, and the shortest working answer is `useSelector` on the spot. The container is not in the request, and the file it opened does not import it, so nothing says that the value should arrive one level up.

What you notice depends on the library. With React Redux, the header's story throws, because it has no `<Provider>`. In the Zustand template the store is a module that needs no provider, so the story renders without an error, ignores its args and shows the live store. Name both files in the request and neither happens.

## Code Examples

### Basic Example: TodoList organism across frameworks

The same section from four of the templates: an alert, a form, and either skeletons or the list.

{::nomarkdown}<div class="code-tabs">{:/}

React
```jsx
// templates/chota-react-redux/src/ui/organisms/TodoList/TodoList.component.jsx
import Alert from "../../atoms/Alert/Alert.component";
import AddTodoForm from "../../molecules/AddTodoForm/AddTodoForm.component";
import TodoItems from "../../molecules/TodoItems/TodoItems.component";
import Skeleton from "../../skeletons/Skeleton/Skeleton.component";

export default function TodoList({ todoData, events }) {
  const {
    onTodoCreate,
    onTodoEdit,
    onTodoUpdate,
    onTodoToggleUpdate,
    onTodoDelete,
  } = events;
  return (
    <>
      {todoData.error ? (
        <Alert
          variant={"error"}
          show={!!todoData.error}
          message={todoData.error}
        />
      ) : null}
      <AddTodoForm
        todoValue={todoData.currentTodoItem.text || ""}
        onTodoAdd={onTodoCreate}
        onTodoUpdate={onTodoUpdate}
        isLoading={todoData.isActionLoading}
        // ... placeholder and button label
      />
      {todoData.isContentLoading ? (
        <>
          <Skeleton height="24px" />
          {/* ... two more */}
        </>
      ) : (
        <>
          <TodoItems
            todos={todoData.todoItems || []}
            onToggleClick={onTodoToggleUpdate}
            onDeleteClick={onTodoDelete}
            onEditClick={onTodoEdit}
            isDisabled={todoData.isActionLoading}
          />
        </>
      )}
    </>
  );
}
```

Angular
```ts
// templates/chota-angular-ngrx/src/ui/organisms/TodoList/TodoList.component.ts
// ...
import { TodoListData } from './TodoList.type';
// ... the other imports

@Component({
  selector: 'app-todo-list',
  standalone: true,
  imports: [AlertComponent, AddTodoFormComponent, TodoItemsComponent, SkeletonComponent],
  templateUrl: './TodoList.component.html',
  styleUrls: ['./TodoList.style.css'],
})
export default class TodoListComponent {
  @Input() todoData: TodoListData = {
    // ... the empty state
  };

  @Input() events: {
    onTodoCreate: (text: string) => void;
    onTodoEdit: (todo: any) => void;
    onTodoUpdate: (text: string) => void;
    onTodoToggleUpdate: (todo: any) => void;
    onTodoDelete: (id: number) => void;
  } = {
    // ... one empty function each
  };
  // ... buttonInfo
}
```

```html
<!-- templates/chota-angular-ngrx/src/ui/organisms/TodoList/TodoList.component.html -->
@if (todoData.error) {
  <app-alert
    variant="error"
    [show]="!!todoData.error"
    [message]="todoData.error"
  ></app-alert>
}
<app-add-todo-form
  [todoValue]="todoData.currentTodoItem.text || ''"
  (onTodoAdd)="events.onTodoCreate($event)"
  (onTodoUpdate)="events.onTodoUpdate($event)"
  placeholder="Add your task"
  [isLoading]="todoData.isActionLoading"
  [buttonInfo]="buttonInfo"
></app-add-todo-form>
@if (todoData.isContentLoading) {
  <app-skeleton height="24px"></app-skeleton>
  <!-- ... two more -->
} @else {
  <app-todo-items
    [todos]="todoData.todoItems"
    [isDisabled]="todoData.isActionLoading"
    (onToggleClick)="events.onTodoToggleUpdate($event)"
    (onDeleteClick)="events.onTodoDelete($event)"
    (onEditClick)="events.onTodoEdit($event)"
  ></app-todo-items>
}
```

Vue
```vue
<!-- templates/chota-vue-pinia/src/ui/organisms/TodoList/TodoList.component.vue -->
<template>
  <div>
    <Alert v-if="todoData.error" variant="error" :show="!!todoData.error" :message="todoData.error" />
    <AddTodoForm :todoValue="todoData.currentTodoItem.text || ''" @onTodoAdd="events.onTodoCreate"
      @onTodoUpdate="events.onTodoUpdate" placeholder="Add your task" :isLoading="todoData.isActionLoading"
      :buttonInfo="getButtonInfo()" />
    <div>
      <template v-if="todoData.isContentLoading">
        <Skeleton height="24px" />
        <!-- ... two more -->
      </template>
      <template v-else>
        <TodoItems
          :todos="todoData.todoItems || []"
          :isDisabled="todoData.isActionLoading"
          @onToggleClick="events.onTodoToggleUpdate"
          @onDeleteClick="events.onTodoDelete"
          @onEditClick="events.onTodoEdit"
        />
      </template>
    </div>
  </div>
</template>
<script>
// ... imports
export default defineComponent({
  components: { Alert, TodoItems, AddTodoForm, Skeleton },
  props: ['todoData', 'events'],
  // ... getButtonInfo
})
</script>
```

Web Components
{% raw %}
```js
// templates/chota-wc-saga/src/ui/organisms/TodoList/TodoList.component.js
import { html } from "lit";
import "../../atoms/Alert/app-alert";
import "../../molecules/AddTodoForm/app-add-todo-form";
import "../../molecules/TodoItems/app-todo-items";
import "../../skeletons/Skeleton/app-skeleton";

export default function TodoList({ todoData, events }) {
  const {
    onTodoCreate,
    onTodoEdit,
    onTodoUpdate,
    onTodoToggleUpdate,
    onTodoDelete,
  } = events;
  return html`
      ${todoData.error ? html`
        <app-alert
          .variant=${"error"}
          .show=${!!todoData.error}
          .message=${todoData.error}
        ></app-alert>
      ` : null}
      <app-add-todo-form
        .todoValue=${todoData.currentTodoItem.text || ""}
        @onTodoAdd=${onTodoCreate}
        @onTodoUpdate=${onTodoUpdate}
        .placeholder=${"Add your task"}
        .isLoading=${todoData.isActionLoading}
        .buttonInfo=${{
          label: todoData.currentTodoItem.text ? "Save" : "Add",
          variant: "primary",
        }} 
      ></app-add-todo-form>
      ${todoData.isContentLoading ? html`
          <app-skeleton height="24px" ></app-skeleton>
          <!-- ... two more -->
      ` : html`
          <app-todo-items
            .todos=${todoData.todoItems || []}
            .isDisabled=${todoData.isActionLoading}
            @onToggleClick=${onTodoToggleUpdate}
            @onDeleteClick=${onTodoDelete}
            @onEditClick=${onTodoEdit}
          ></app-todo-items>
      `}
  `;
}
```
{% endraw %}

{::nomarkdown}</div>{:/}

Look at what the four files share. The data and the callbacks come in under the same names, whichever store sits behind them. None of them imports anything from `state/`: the Angular one describes its data in a type of its own. And the form is outside the loading branch in every version, so it is there whatever the request is doing.

### Advanced Example: the contract as a type

The Stencil template writes both props down in a file of its own:

```ts
// templates/stencil-wc-saga/src/ui/organisms/TodoList/TodoList.type.ts
import { Todo } from '../../atoms/TodoItem/TodoItem.type';

export interface TodoListData {
  isActionLoading: boolean;
  isContentLoading: boolean;
  error: string;
  todoItems: Todo[];
  currentTodoItem: Partial<Todo>;
}

export interface TodoListEvents {
  onTodoCreate: (text: string) => void;
  onTodoEdit: (todo: Todo) => void;
  onTodoUpdate: (text: string) => void;
  onTodoToggleUpdate: (todo: Todo) => void;
  onTodoDelete: (id: string) => void;
}
```

Which callbacks get a todo and which get an id is no longer a guess. The container has to match it too, so an event that is in the type and missing from the container fails the build. In a JavaScript project, a JSDoc `@typedef` in the same place tells an agent the same thing.

## Context Engineering

An organism sits between the molecules it draws and the container that feeds it. An agent needs the contract on each side and nothing beyond it.

### What the agent needs to see

| Context | Why it earns its place |
| --- | --- |
| `src/ui/organisms/TodoList/` (component, stories, test) | A finished section: the two props, the state handling, one story per state |
| `src/ui/molecules/TodoItems/TodoItems.component.jsx`, and any other molecule it will draw | What each callback passes up |
| `src/state/todo/todo.initial.js` | The exact names: `isContentLoading`, `isActionLoading`, `error` |
| `src/containers/TodoListContainer.jsx` | The only caller. A new field or event changes both files |
| What to show while loading, after a failure and with no items | The request rarely says it, so you get the ready state alone |

**Leave out** the actions, the reducer, the sagas and the API client. With `todo.actions.js` open, a dispatch from inside the organism is one import away. Leave out the page as well. A section written against one page starts to carry that page's widths and margins.

### A rule worth writing down

```markdown
## Organisms (src/ui/organisms)
- Props are `<name>Data` and `events`, plus children when it has a slot.
- No store hook, dispatch or fetch. Import nothing from state/, not even a type.
- Never import from containers/. A new value is added in the container first.
- Loading, failed and empty change the results area, never the whole section.
- Never show the empty text while `error` is set.
- Call events with plain values (text, id, item), not with a DOM event.
- Draw controls with the atoms. No raw button or input, no onClick on a heading.
- One story per state: Default, Empty, Loading, Error.
```

### How to check the result

- **Imports.** Run this in the template. All eleven print nothing:

  ```bash
  grep -rnE "useSelector|useDispatch|useStore|@ngrx/store|fetch\(|(containers|state)/" \
    src/ui/organisms --include='*.component.*' --exclude='*.spec.*'
  ```

- **Tests without a store.** In `stencil-wc-saga`, `npx vitest run src/ui/organisms` (it needs Chromium) passes 7 tests in 3 files, and none of them creates a store. If a test for your organism needs the app's store to show its data, the boundary has moved.
- **The four stories.** Open Default, Empty, Loading and Error. The same controls should be there in all four, and Error should not also claim that the list is empty.
- **Args.** Change one item's text in the Default story. If the screen does not follow, the organism reads something other than its props.

## Common Mistakes

### 1. Reading the store for one more value
**Mistake:** Adding a hook to the organism because the request named the organism.

```jsx
// ❌ BAD: the header can no longer be drawn without the todo state
export default function SiteHeader({ headerData }) {
  const todos = useSelector((state) => state.todo.todoItems);
  const openCount = todos.filter((todo) => !todo.completed).length;
  return <header>{headerData.brandName} ({openCount} open)</header>;
}
```

```jsx
// ✅ GOOD: in SiteHeaderContainer, the value joins the data prop
const openCount = useSelector(getOpenTodoCount);
const headerData = { brandName: config.name, theme: config.theme, openCount };

// in SiteHeader, one more field is drawn
<header>{headerData.brandName} ({headerData.openCount} open)</header>
```

**Why it matters:** The first diff is shorter and touches one file, so it reads well in review. The cost comes later: the header's story, its test and every other app that wants the header now need a todo slice.

### 2. Letting one state replace the whole section
**Mistake:** Starting the component with a row of early returns.

```jsx
// ❌ BAD: a filter with no matches removes the filter bar
export default function ProductGrid({ productData, events }) {
  if (productData.isContentLoading) return <Skeleton height="240px" />;
  if (!productData.products.length) return <p>No products found.</p>;
  return (
    <section>
      <FilterBar filters={productData.filters} onChange={events.onFilterChange} />
      <ProductItems products={productData.products} />
    </section>
  );
}
```

```jsx
// ✅ GOOD: the states compete for one place, and the controls stay
export default function ProductGrid({ productData, events }) {
  const { products, filters, isContentLoading, error } = productData;

  let results = <ProductItems products={products} />;
  if (isContentLoading) results = <Skeleton height="240px" />;
  else if (error) results = <Alert variant="error" show message={error} />;
  else if (!products.length) results = <p>No products match these filters.</p>;

  return (
    <section>
      <FilterBar filters={filters} onChange={events.onFilterChange} />
      {results}
    </section>
  );
}
```

**Why it matters:** In the first version the user picks a filter, gets no products, and has nothing left to undo it with. Every reload also unmounts the filter bar, so keyboard focus is lost. Early returns are the shortest way to write four states, and each story looks right on its own, so ask for the states together.

### 3. Importing a container into an organism
**Mistake:** Placing a connected section inside a presentational one.

```jsx
// ❌ BAD: a story for the header now needs the cart's store
import CartMenuContainer from "../../../containers/CartMenuContainer";

export default function SiteHeader({ headerData }) {
  return <header><h1>{headerData.brandName}</h1><CartMenuContainer /></header>;
}
```

```jsx
// ✅ GOOD: the header leaves a slot
export default function SiteHeader({ headerData, children }) {
  return <header><h1>{headerData.brandName}</h1>{children}</header>;
}

// the page fills it; SiteHeaderContainer passes children on
<SiteHeaderContainer>
  <CartMenuContainer />
</SiteHeaderContainer>
```

**Why it matters:** One import makes the whole header connected, and the line looks like ordinary composition. Use a slot when the inner part has its own events and states. When you only need a number, pass it in the data prop as in mistake 1.

### 4. Drawing a control by hand
**Mistake:** Writing the markup of a control instead of using the atom, because the section is the only place that needs it. `SiteHeader` in the `chota-react-*` templates does this today with its theme toggle.

```jsx
// ❌ BAD: Tab skips it, and its name is an emoji
<h1 role="button" className="pointer" onClick={() => events.onThemeChangeClick()}>
  🌙
</h1>
```

```jsx
// ✅ GOOD: the Button atom, with a name
<Button
  type="button"
  className="button clear"
  aria-label="Switch to dark theme"
  onClick={() => events.onThemeChangeClick()}
>
  🌙
</Button>
```

**Why it matters:** The role changes what is announced and adds no keyboard behaviour. An agent that has not seen the `atoms/` folder will write the control again, and the next change to `Button` will miss it.

## Quick Quiz

{% include quiz.html id="organism-1"
   question="Two reviewers cannot agree whether <code>CommentForm</code> is a molecule or an organism. What should settle the review?"
   options="A|The number of atoms it contains;;B|Whether it is used on more than one page;;C|That it draws from props and imports no store, in either folder;;D|A vote, since the level decides which files it may import from the state layer"
   correct="C"
   explanation="Both levels follow the same dependency rule, so a wrong folder is cheap to fix. A store import is not, because it changes who can use the component and how it can be tested." %}

{% include quiz.html id="organism-2"
   question="You want an agent to show the number of unread messages in the header. Which files should the request name?"
   options="A|The header organism, because that is where the number appears;;B|The header organism and its container;;C|The messages reducer and the page"
   correct="B"
   explanation="The value enters in the container and is drawn in the organism. Name only the organism and the shortest answer is a store hook inside it." %}

{% include quiz.html id="organism-3"
   question="A user picks a filter that matches no products, and the filter bar disappears too. What is wrong?"
   options="A|The empty state replaces the whole section;;B|The filter should be local state in the organism;;C|The container should not pass an empty array;;D|The molecule for the filter bar needs its own empty state"
   correct="A"
   explanation="An early return for the empty state removed the controls together with the results. Keep the filter bar outside the choice, and let the states compete only for the place where the results go." %}

{% include quiz.html id="organism-4"
   question="In the Zustand template, a changed <code>TodoList</code> says &quot;Nothing to display here&quot; in its Loading story. What is the most likely cause?"
   options="A|Storybook has cached the previous story;;B|The skeleton has no height;;C|The story is missing a Provider;;D|The organism calls useStore, so it ignores its args"
   correct="D"
   explanation="That store is a module and needs no provider, so nothing throws. The story draws the live store, which has no todos in Storybook. With React Redux the same mistake throws." %}

{% include quiz.html id="organism-5"
   question="The first request for a list fails, so there are no items. What should the organism show below its form?"
   options="A|The empty text, since the list has no items;;B|The error, and no claim that the list is empty;;C|Skeletons until a later request works"
   correct="B"
   explanation="An empty array after a failure means we do not know, not that there is nothing. The organism holds both the error and the items, so it is the place that can tell the two apart." %}

## References

- [Atomic Design, chapter 2: Organisms](https://atomicdesign.bradfrost.com/chapter-2/#organisms), Brad Frost
- [Atomic Design Systems: Why the Labels Don't Matter](https://www.qt.io/blog/atomic-design-systems-why-the-labels-dont-matter), Peter Rohles, Qt, November 2025: the molecule-or-organism debate, with Frost's own answer to it
- [Building pages with Storybook](https://storybook.js.org/docs/writing-stories/build-pages-with-storybook), Storybook documentation: presentational screens, and what an embedded container costs
- [Designing Empty States in Complex Applications](https://www.nngroup.com/articles/empty-state-interface-design/), Kate Kaplan, Nielsen Norman Group, 2021: why "no records" is harmful when it is not true
- [Sharing State Between Components](https://react.dev/learn/sharing-state-between-components), React documentation
- [Why an organism should not fetch its own data](/blog/why-organisms-should-not-fetch.html): the longer argument for the boundary
- [Container](../server/container.html): the file that fills the two props
- [Molecule](molecule.html): the level an organism is built from
