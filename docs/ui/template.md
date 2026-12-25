---
title: Template
layout: doc
slug: template
reviewed: 2026-12-24
---
# Template

> - A page's regions and their order, with nothing in them yet
> - The one component that knows which part of the page is `main`
> - Describe it to an agent by its regions, never by its finished screen

## Key Insight

A template is a layout component that fixes a page's regions and their order, and leaves each region empty for the page to fill. It answers three questions once: which regions exist, how wide they are, and what happens to them on a narrow screen. A [page](../server/page.html) answers the fourth, which is what goes in them.

A good template is almost empty, and that makes it awkward to delegate. You ask for a screen, so an agent gives you a screen, with the heading, the cards and the menu links typed into the layout. Ask for named regions instead and you get something the next page can use.

## Detailed Description

### Where the boundary sits

A template lives in `src/ui/templates/<Name>/`. Each project in the repository's own `templates/` folder has exactly one, called `Layout`. (This page calls those projects starters, to keep the two meanings apart.) In the React starters `Layout` is eleven lines long and imports a single file, its own stylesheet.

A page imports a template, and nothing below it does. Three neighbours are easy to confuse with it:

- The [page](../server/page.html) picks the template and puts a [container](../server/container.html) in each region.
- The [app shell](../server/app-shell.html) goes around it: providers, error boundary, whatever must paint before data arrives.
- A [skeleton](skeleton.html) stands in for the content of a region while it loads. The region itself does not move.

### Regions, not data

A template's props are places: `children`, `header`, `sidebar`. When a prop is called `product` or `user`, you are writing an [organism](organism.html).

In Brad Frost's book, a homepage template already names the organisms it holds. The starters here stop one step earlier, for a practical reason. The header needs a brand name and a theme from the store. If `Layout` imported `SiteHeader`, it would have to accept `headerData` and `events` only to pass them on. With an open region, the page places `SiteHeaderContainer` there and `Layout` never learns that a theme exists.

Region names are the contract, and a wrong one fails quietly. React ignores an unknown prop, Vue drops an unknown slot, and a custom element does not draw a child whose `slot` matches nothing. Type the regions where the framework lets you, so that a compiler objects.

### Landmarks and reading order

No other component can tell which part of the page is the main one, so `<main>` belongs in the template. `SiteHeader` brings its own `<header>`, and the template has to place that outside `<main>`. Inside it, the browser stops exposing the header as the page banner.

The starters show how easily this is missed. `stencil-wc-saga` gets both landmarks from Ionic's `ion-header` and `ion-content`. `chota-wc-saga` puts `<main>` around the whole view, header included. The React, Vue and Angular starters draw a plain `div` and have no `<main>` at all. No test complains, because the `Layout` tests never check for landmarks.

Write the regions in reading order. Tab follows the source, so a sidebar pulled to the front with CSS `order` is seen first and focused last.

### How many templates

One per page shape. A product page and an article with the same regions share a template, whatever they contain. A page that needs a region the others never have, or a different width, is a second shape and gets its own file.

Name the file after the shape. `SidebarLayout` can serve any page. `HomePageTemplate` reads like a mistake the first time the about page renders it.

Page width, gutters and page-level [breakpoints](rwd.html) belong to the shape too. In the Chota starters, the `370px` in `Layout` is the only `max-width` in their own stylesheets.

### Rendered by the page or by the router

In the starters, the page renders `Layout` itself (in Vue, `App.vue` plays that part). That is the simplest arrangement, and with one route it costs nothing. With several routes you have a choice:

- **Each page renders its own.** Moving between pages mounts a new layout, so an open sidebar closes and its scroll position is lost.
- **The router holds it**, as a layout route in React Router or `layout.tsx` in Next.js. It stays mounted and keeps its state. It also does not run again on navigation, which is why Next.js warns against [auth checks in layouts](https://nextjs.org/docs/app/guides/authentication#layouts-and-auth-checks).

Next.js also has a `template.tsx` file, and it means something else: a wrapper that remounts when its route segment changes. In a Next.js repository, say which of the two you want.

### Two requests that go wrong

"Build the settings page with a sidebar" names a screen and no regions. An agent either writes the grid straight into `SettingsPage`, or creates a `SettingsTemplate` with the user's plan and five menu links inside. Both look finished. The cost appears when the billing page needs the same shape and there is nothing to reuse.

"Make this page wider" is worse. The agent searches for the width, finds `370px` in `Layout`, and changes it. The page you asked about now looks right, so the change is easy to approve, and every other page has changed with it.

## Code Examples

### Basic Example: Layout across frameworks

One region, one width. This is the whole component in each framework.

{::nomarkdown}<div class="code-tabs">{:/}

React
```jsx
// templates/chota-react-rtk/src/ui/templates/Layout/Layout.component.jsx
import "./Layout.style.css";

export default function Layout({ children }) {
  return (
    <div className="container layout">
      {children}
    </div>
  );
}
```

Angular
```ts
// templates/chota-angular-ngrx/src/ui/templates/Layout/Layout.component.ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-layout',
  standalone: true,
  templateUrl: './Layout.component.html',
  styleUrls: ['./Layout.style.css'],
})
export default class LayoutComponent {
}
```

```html
<!-- templates/chota-angular-ngrx/src/ui/templates/Layout/Layout.component.html -->
<div
  class="container layout"
>
  <ng-content></ng-content>
</div>
```

Vue
```vue
<!-- templates/chota-vue-pinia/src/ui/templates/Layout/Layout.component.vue -->
<!-- istanbul ignore next -->
<template>
  <div class="container layout">
    <slot />
  </div>
</template>

<style scoped src="./Layout.style.css"></style>
```

Web Components
```js
// templates/chota-wc-saga/src/ui/templates/Layout/Layout.component.js
import { html } from "lit";
import useComputedStyles from "../../../utils/theme/hooks/useComputedStyles";

import style from "./Layout.style.js";

export default function Layout() {
  useComputedStyles(this, [style]);
  return html`
    <div class="container layout">
      <slot></slot>
    </div>
  `;
}
```

{::nomarkdown}</div>{:/}

Look for what is absent: no store, no text, no organism. The stylesheet holds one rule, `.layout.container { max-width: 370px; }`. The doubled class matters, because Chota already sets a `max-width` on `.container` and two classes win whatever the load order.

When you copy it, add a `header` region and a `<main>`. Mistake 3 below shows why it takes both.

### Practical Example: a region with a name

The Stencil starter keeps its header still while the content scrolls, so one hole is not enough.

```tsx
// templates/stencil-wc-saga/src/ui/templates/Layout/Layout.component.tsx
// ... imports
@Component({
  tag: 'app-layout',
  styleUrl: 'Layout.style.css',
  shadow: true,
})
export class AppLayout {
  render() {
    return (
      <ion-app>
        <div class="ion-page">
          <slot name="header"></slot>
          <ion-content>
            <div class="container">
              <slot></slot>
            </div>
          </ion-content>
        </div>
      </ion-app>
    );
  }
}
```

```tsx
// templates/stencil-wc-saga/src/pages/todo-page.tsx
// ... imports
@Component({ tag: 'todo-page' })
export class TodoPage {
  render() {
    return (
      <app-layout>
        <config-container></config-container>
        <site-header-container slot="header"></site-header-container>
        <todo-list-container></todo-list-container>
        <todo-filters-container></todo-filters-container>
      </app-layout>
    );
  }
}
```

`ion-content` carries `role="main"`, and the header region sits outside it. `slot="header"` works because the container is a direct child of `app-layout`. Wrap it in a `div` and the header lands in the scrolling content.

### Advanced Example: a second page shape

A board page needs its filters beside the list. That is a new region and a new width, so it is a new template. `Layout` is not touched.

```jsx
// SidebarLayout.component.jsx, a new template
import "./SidebarLayout.style.css";

export default function SidebarLayout({ header, sidebar, children }) {
  return (
    <div className="sidebar-layout">
      {header}
      <div className="sidebar-layout__body">
        <main>{children}</main>
        <aside>{sidebar}</aside>
      </div>
    </div>
  );
}
```

```css
/* SidebarLayout.style.css */
.sidebar-layout {
  max-width: 960px;
  margin: 0 auto;
  padding: 0 1.6rem;
}

@media (min-width: 48em) {
  .sidebar-layout__body {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 280px;
    gap: 2.4rem;
  }
}
```

```jsx
// BoardPage.jsx: the page fills the regions
export default function BoardPage() {
  return (
    <SidebarLayout
      header={<SiteHeaderContainer />}
      sidebar={<TodoFiltersContainer />}
    >
      <TodoListContainer />
    </SidebarLayout>
  );
}
```

On a phone the source order applies: header, list, filters. No rule is needed for it.

## Context Engineering

The missing context here is a list of regions. It is a few lines long, it is not in the repository, and a picture of the finished screen does not replace it.

### What the agent needs to see

| Context | Why it earns its place |
| --- | --- |
| The regions, written out: name, element, required or optional, place on a narrow screen | This is the specification. Everything else is typing |
| `src/ui/templates/Layout/` | Shows how little a template contains |
| `src/pages/index.jsx` | Shows that a page fills regions with containers |
| Output of `grep -rn "templates/Layout" src` | The pages that change if `Layout` does |
| [`ui-template`](/skills/ui-template/SKILL.md) skill | The boundary, loaded when a file under `ui/templates/` is open |

**Leave out** the mock-up with real copy in it, the organisms' source and the API types. All three describe content, and content is what must stay out of the file. If you want to give it a picture, use a wireframe of labelled boxes.

### A rule worth writing down

```markdown
## Templates (src/ui/templates)
- "Template" means a component in this folder, not Next.js template.tsx.
- Props are regions: children, header, sidebar. No data, no text, no flags.
- Never import from state/, containers/, pages/ or organisms/.
- Render the page's only <main>. The header region sits outside it.
- Write regions in reading order. Never move them with CSS order.
- Page width, gutters and page-level @media live here, not in pages.
- New regions or a new width: add a template named after its shape.
- Before editing a template, list the pages that import it.
```

### How to check the result

- **Imports.** In `chota-react-rtk` this prints one line, `import "./Layout.style.css";`. A second line needs a reason:

  ```bash
  grep -rhE "^import" src/ui/templates --include='*.component.jsx'
  ```

- **One owner for width.** `grep -rnE "max-width|@media" src --include='*.css'` also prints one line there, from `Layout.style.css`. A page's stylesheet in that list means the page has started its own layout.
- **Regions.** Put a plain `<p>` in each region and assert where it lands. `Layout.test.tsx` in `stencil-wc-saga` does this, and `npx vitest run src/ui/templates/Layout` passes there with 1 test.
- **One main.** On the running page, Lighthouse must report "Document has a main landmark". Do not rely on Storybook for this one. Its accessibility panel runs axe inside the story's `<body>`, and axe skips the main-landmark rule unless it gets the whole document.

## Common Mistakes

### 1. Passing data where a region belongs
**Mistake:** The template accepts the page's data and draws the organisms itself.

```jsx
// ❌ BAD: the layout knows what a user and a plan are
export default function SettingsTemplate({ user, plan, onLogout }) {
  return (
    <div className="settings">
      <SiteHeader userName={user.name} onLogout={onLogout} />
      <main>
        <h1>Settings</h1>
        <PlanCard plan={plan} />
      </main>
    </div>
  );
}
```

```jsx
// ✅ GOOD: the page decides, the template only places
export default function SettingsPage() {
  return (
    <SidebarLayout
      header={<SiteHeaderContainer />}
      sidebar={<SettingsMenuContainer />}
    >
      <PlanContainer />
    </SidebarLayout>
  );
}
```

**Why it matters:** The first version can only ever be the settings page. Each new field on `user` or `plan` also becomes a reason to edit a layout, and its story needs fixtures where a few paragraphs would do.

### 2. Changing the shared layout to fix one page
**Mistake:** The task names one page, and the edit lands in the file every page uses.

```css
/* ❌ BAD: "make the board wider" */
.layout.container {
  max-width: 960px; /* was 370px */
}
```

```jsx
// ✅ GOOD: the board gets the shape it needs, Layout keeps its width
<SidebarLayout header={<SiteHeaderContainer />} sidebar={<TodoFiltersContainer />}>
  <TodoListContainer />
</SidebarLayout>
```

**Why it matters:** One changed line in a small stylesheet looks harmless in review, and nobody opens the other pages. Overriding the width from the page's own CSS avoids that problem and creates another: the page's shape is now defined in two files.

### 3. Wrapping everything in main
**Mistake:** Adding the missing landmark in the quickest place, around the whole layout.

```jsx
// ❌ BAD: the site header is now part of the main content
export default function Layout({ children }) {
  return <main className="container layout">{children}</main>;
}
```

```jsx
// ✅ GOOD: two regions, and only one of them is main
export default function Layout({ header, children }) {
  return (
    <div className="container layout">
      {header}
      <main>{children}</main>
    </div>
  );
}
```

**Why it matters:** An audit accepts the bad version, because the document does have a `<main>`. A screen reader user who jumps to it lands on the site header, which they were trying to skip. The opposite slip is a page that adds its own `<main>` inside the template's, which leaves two.

### 4. One layout with a flag for every page
**Mistake:** Each new page adds a switch to `Layout`.

```jsx
// ❌ BAD: which of these combinations has anyone looked at?
<Layout wide hideHeader centred noPadding>
  <CheckoutContainer />
</Layout>
```

```jsx
// ✅ GOOD: a shape with a name
<FocusLayout>
  <CheckoutContainer />
</FocusLayout>
```

**Why it matters:** Four flags describe sixteen layouts, and nobody designed most of them. Each new flag doubles the screens to look at, at every width. Two short templates are easier to check than one that branches.

## Quick Quiz

{% include quiz.html id="template-1"
   question="A product page and a blog article both have a header, a wide main column and a right sidebar. Only the content differs. How many templates do you need?"
   options="A|One;;B|Two, because a product and an article are different content types;;C|None, because each page can write its own grid"
   correct="A"
   explanation="Regions decide the number of templates, and these pages have the same ones. A second file with the same shape would drift from the first." %}

{% include quiz.html id="template-2"
   question="You ask an agent to make the board page wider. The diff changes <code>max-width</code> in <code>Layout.style.css</code>. What do you do?"
   options="A|Approve it, because the board now looks right;;B|Move the new width into the board page's stylesheet;;C|Ask for a second template with the wider shape;;D|Add a <code>wide</code> flag to <code>Layout</code>"
   correct="C"
   explanation="The edit resizes every page that uses Layout. A different width is a different shape, so it gets its own template. An override in the page would split the shape across two files, and a flag starts a pile." %}

{% include quiz.html id="template-3"
   question="Which input helps an agent most when it writes a new template?"
   options="A|A mock-up of the finished screen with real headings and cards;;B|A list of regions with their elements and their order on a narrow screen;;C|The source of every organism that the page will show;;D|The response type of the page's API"
   correct="B"
   explanation="A template is its regions, so the list is the specification. The other three all show content, which is what the agent would then write into the layout." %}

{% include quiz.html id="template-4"
   question="Storybook's accessibility panel is clean for <code>Layout</code>, yet the app has no main landmark. Why?"
   options="A|The panel tests colour contrast and nothing else;;B|A <code>div</code> with a class of <code>layout</code> counts as a landmark;;C|The story passes no header, so there is nothing to mark;;D|The panel checks inside the story, and the rule needs a whole document"
   correct="D"
   explanation="axe skips that rule unless it is given the whole document, so a story never fails it. Check the running page with Lighthouse, or count its main elements." %}

{% include quiz.html id="template-5"
   question="The site header shows a theme that lives in the store. How should <code>Layout</code> get it?"
   options="A|It does not. The page places a header container in the header region;;B|It selects the theme from the store and passes it to the header it renders;;C|The page passes <code>headerData</code> to <code>Layout</code>, which hands it to the header"
   correct="A"
   explanation="Layout offers a place and never learns what is in it. Selecting the theme ties the layout to the store. Passing the data through makes the layout change whenever the header does." %}

## References

- [Atomic Design, chapter 2: Templates](https://atomicdesign.bradfrost.com/chapter-2/#templates), Brad Frost
- [Landmark Regions](https://www.w3.org/WAI/ARIA/apg/practices/landmark-regions/), ARIA Authoring Practices Guide, W3C
- [template.js](https://nextjs.org/docs/app/api-reference/file-conventions/template), Next.js documentation, updated March 2026: how it differs from `layout.js`, and when each one remounts
- [PageLayout: a composable app layout](https://developer.dynatrace.com/blog/pagelayout-component/), Dynatrace, July 2026: a design system replaces its page component so that the layout frame and the routed content can fill different slots
- [PageLayout accessibility](https://primer.style/product/components/page-layout/accessibility), Primer, GitHub's design system: the landmark and order tests they list for a layout
- [Use CSS reading-flow for logical sequential focus navigation](https://developer.chrome.com/blog/reading-flow), Chrome for Developers, May 2025: what happens when visual order and source order differ
- [Page](../server/page.html): what goes in the regions
- [Atomic Design](atomic-design.html): how to decide a component's level
