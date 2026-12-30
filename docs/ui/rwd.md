---
title: Responsive Web Design
layout: doc
slug: rwd
reviewed: 2026-12-29
---

# Responsive Web Design

> - Constraints first: the layout fits any width before you write a query
> - The page asks the viewport, a component asks its container
> - An agent cannot see the screen, so give it widths and a number to measure

## Key Insight

Responsive web design means one set of markup and styles that stays usable at any width, with no version per device. Most of it comes from constraints: a maximum width, a row that may wrap, an input that may shrink. Queries handle what is left, when the arrangement itself has to change.

An agent writes this CSS for a screen it never sees. The code reads well and the unit tests pass, because jsdom has no layout, and the page still scrolls sideways on a phone. What you add is a short list of widths and one number to measure at each.

## Detailed Description

### Fit first, then query

Work in this order, and stop when the layout holds:

1. **Let it fit.** Use `max-width` where you were about to write `width`. Give rows `flex-wrap: wrap`. Give an input inside a row `min-width: 0`, and give images `max-width: 100%` with `height: auto`.
2. **Ask the container.** If a component needs a different arrangement when it has more room, use `@container`.
3. **Ask the viewport.** If the page needs another column, use `@media`.

The Elegant templates stop at step 1. No file under `src/ui` writes a `@media` or `@container` rule in any of them. The `Layout` template caps the column (370px in the chota templates, 448px in the shadcn ones, 600px in Stencil and Material UI) and the rows inside stretch to fill it. One row does not fit at 320px, and it comes up again below. The first screen with two columns will need the other two steps.

All of it depends on the viewport `<meta>` tag in `index.html`. Without it a phone lays the page out at a desktop width and shrinks the picture. Every template has the tag, and Next.js writes it for you. Check it when somebody adds a second HTML file. Never let `maximum-scale` or `user-scalable=no` into it: they try to stop people zooming.

### Who asks which question

- **The [template](template.html)** in `src/ui/templates` owns the page's columns. It is the natural home for a width-based `@media` rule, because it is the part that spans the viewport.
- **An [organism](organism.html)** arranges what is inside it. A site header as wide as the page may use `@media`. Anything that sits in a column should use `@container`.
- **A [molecule](molecule.html) or an atom** never asks for the viewport's width. It wraps, stretches and shrinks in the space it is given.

The reason is reuse. A card that reads the viewport assumes it has the whole viewport to itself. Put it in a side column on a wide screen and it takes the wide arrangement in a narrow space.

One word needs care in a prompt. The container in a container query is an element that CSS measures. It is not the [container](../server/container.html) that connects a component to state, and it is not chota's `.container` class.

All of this is about width. `prefers-reduced-motion` and `prefers-color-scheme` describe the user, so any component may ask for them.

### Choosing a breakpoint

Make the window narrower until the layout breaks. That width is the breakpoint, and the reason belongs in a comment beside it. A width taken from a phone model tells the next reader nothing about your layout.

Write the narrow layout as the plain rule and add to it with `min-width`. Nothing then has to be undone. You will read that this sends less CSS to phones. It does not: the browser downloads the whole stylesheet, whichever queries match. The gain is a stylesheet you can read from top to bottom.

A breakpoint cannot be a [theme](theme.html) token. `var()` does not work in a `@media` condition, and `@custom-media`, the planned answer, is not on by default in any browser as of December 2026. Keep the set of widths small and write the same values everywhere.

### Check what a rem is

The chota stylesheet sets the root font size to 62.5%, so `1rem` is 10px in the chota templates. In `stencil-wc-saga` it is 16px. An agent assumes 16, and `padding: 1rem` comes out smaller than it intended.

Queries make this stranger. In `@media`, `rem` ignores the page's CSS and uses the browser's own font size. In `@container`, it follows the root element. In a chota template:

| Condition | True from |
| --- | --- |
| `@media (min-width: 40rem)` | 640px |
| `@container (min-width: 40rem)` | 400px |

Write container widths in `px` and the question does not come up.

Text that scales with width needs care too. Keep a `rem` part in the middle of the `clamp()`, as in `clamp(1.6rem, 1.2rem + 1vw, 2.4rem)`. Text sized in `vw` alone does not grow when the user zooms.

### What an agent gets wrong

Ask for "a responsive page" and you usually get three breakpoints copied from a CSS framework, whether or not anything breaks at those widths. Without a browser the agent cannot find the real ones, because it never saw the layout break.

It also cannot see which content is the longest. The filter row in the chota templates is a good example. Its component looks harmless: a flex row of links. The labels arrive from `filters.initial.js`, one of them is "Completed", and the row needs 357px. It fits a 360px phone. At 320px the last filter is cut off and the page scrolls sideways. The tests pass, because none of them sets a width.

320px is a desktop width too. A 1280px window zoomed to 400% is 320 CSS pixels wide, and WCAG 1.4.10 asks for content that works there without scrolling in two directions.

## Code Examples

### Basic Example: A column with a cap and a row that shrinks

Two files from the templates that work at any width with no query. The first caps the page:

```css
/* templates/chota-react-redux/src/ui/templates/Layout/Layout.style.css */
.layout.container {
  max-width: 370px;
}
```

chota's `.container` already sets `width: 100%` below 600px, so the column is fluid on a phone and stops growing at 370px. The second is a text field beside a button. Its gap, `--spacer-3`, is a spacing step from the template's `src/ui/theme.css`, 12px here:

```css
/* templates/stencil-wc-saga/src/ui/molecules/AddTodoForm/AddTodoForm.style.css */
:host {
  display: block;
}

form {
  display: flex;
  align-items: center;
  gap: var(--spacer-3);
}

app-input {
  flex: 1;
  min-width: 0;
}
```

`min-width: 0` is the line to remember. A flex item refuses to become narrower than its content by default, and a text field has a width of its own. Without that line the button can be pushed off the screen.

### Practical Example: The page asks the viewport, the card asks its slot

A dashboard with a main column and a side column. The same card appears in both.

```css
/* Dashboard.style.css, a template */
.dashboard {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 2rem;
}

/* Below 1024px the side column squeezes the list until its rows wrap */
@media (min-width: 1024px) {
  .dashboard {
    grid-template-columns: minmax(0, 1fr) 320px;
  }
}
```

```css
/* ProjectCard.style.css, an organism */
.project-card-slot {
  container: project-card / inline-size;
}

.project-card {
  display: grid;
  gap: 1rem;
}

/* Below 420px a title beside the picture runs to three lines */
@container project-card (min-width: 420px) {
  .project-card {
    grid-template-columns: 120px minmax(0, 1fr);
  }
}
```

In a 1280px window the card in the main column puts its picture beside the text, and the card in the side column stacks. The viewport is the same for both, so no media query could tell them apart.

The slot is a separate element because a container cannot match its own query. In a web component the host is the slot: put `container-type: inline-size` on `:host` and query it from the shadow styles. Give the slot a width from its parent, since a container's content no longer counts towards its width. In a shrinking flex row it collapses to nothing.

### Advanced Example: A width check the agent can run

This turns "is it responsive?" into an exit code. It needs Playwright and a running app.

```js
// check-widths.mjs, run as: node check-widths.mjs <url>
import { chromium } from "playwright";

const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(process.argv[2], { waitUntil: "networkidle" });

for (const width of [320, 768, 1280]) {
  await page.setViewportSize({ width, height: 800 });
  const needed = await page.evaluate(() => document.documentElement.scrollWidth);
  console.log(width, needed > width ? `scrolls, needs ${needed}px` : "fits");
  if (needed > width) process.exitCode = 1;
}
await browser.close();
```

Load the page with real data before you trust it. An empty list hides the rows most likely to overflow.

## Context Engineering

Everything that decides a responsive layout is outside the component's own file: the parent's width, the root font size, the longest label, the widths you support. Those four facts are the context.

### What the agent needs to see

| Context | Why it earns its place |
| --- | --- |
| The widths to support, and what changes at each | No file in the repository says it |
| `src/ui/templates/Layout/Layout.style.css` | The cap that every component inside has to live with |
| `src/ui/theme.css`, plus the sentence "1rem is 10px here" | The 62.5% is in `node_modules/chota`, which the agent will not open |
| `src/state/filters/filters.initial.js`, or other real content | The longest label decides where a row breaks |
| [`ui-rwd`](/skills/ui-rwd/SKILL.md) skill | Which layer may use which query |

**Leave out** lists of devices, the rest of `chota.css` (about a thousand lines) and a design drawn at a single width. From one 1440px picture an agent copies 1440px measurements. If that picture is all you have, write beside it what should happen at 320.

### A rule worth writing down

```markdown
## Responsive CSS (src/ui)
- Every page works at 320, 768 and 1280px with no sideways scroll.
- Fit first: max-width, flex-wrap, min-width: 0. Then add a query if needed.
- @media on width: only in templates/ and full-width organisms, min-width only.
- A component used in slots of different sizes: @container on a wrapper.
- A comment beside each breakpoint says what breaks below it.
- 1rem is 10px here (chota). In @media, 1rem is the browser's 16px.
- No var() in @media. No innerWidth or matchMedia to choose markup.
- Never fix sideways scroll with overflow: hidden. Run check-widths.mjs.
```

### How to check the result

- **Sideways scroll.** Run `check-widths.mjs` from the example above. On the built apps in December 2026, the Stencil, shadcn and Material UI templates fit at all three widths. `chota-wc-saga` fails with `320 scrolls, needs 357px`, and the other chota templates fail at 320 as well.
- **Who uses a query.** In December 2026 this prints nothing in any template, so each line it prints after a change is new. In a Tailwind project, look for class names that start with `sm:`, `md:` or `lg:` as well, because there a query is part of the name. The shadcn templates have two, both about text, in `src/ui/shadcn`. Check that it is in the right layer:

  ```bash
  grep -rnE "@(media|container)" src/ui
  ```

- **Zoom.** Set a 1280px window to 400%. Everything is still there, and you scroll in one direction only.
- **Slot.** For a component with a `@container` rule, write one [story](story.html) that renders it in a 280px wrapper and in a 600px wrapper. The two must look different at the same window size.

## Common Mistakes

### 1. A row that only fits its demo text
**Mistake:** Laying items out in a row and assuming they fit, because they did with the labels at hand.

```css
/* ❌ BAD: chota's own .grouped, used for the filter row. It cannot wrap */
.grouped {
  display: flex;
}
.grouped > *:not(:last-child) {
  margin-right: 16px;
}
```

```css
/* ✅ GOOD: a second line when it is needed, with even gaps */
.filters {
  display: flex;
  flex-wrap: wrap;
  gap: var(--spacer-2);
}
/* chota gives neighbouring buttons a margin, gap replaces it.
   In Lit and Angular the neighbours are app-link elements */
.filters > .button + .button {
  margin-left: 0;
}
```

**Why it matters:** The page becomes as wide as its widest row, so one row makes every screen that uses it scroll sideways. A translation can do it months later: "Completed" is "Abgeschlossen" in German. A row that may wrap survives text nobody has written yet, and it needs no breakpoint.

### 2. A query that can never match
**Mistake:** Styling the container from its own query, or keeping a breakpoint in a custom property.

```css
/* ❌ BAD: .card is the container, so this rule cannot reach it */
.card { container-type: inline-size; }
@container (min-width: 420px) {
  .card { display: flex; }
}

/* ❌ BAD: a custom property has no value in a media condition */
@media (min-width: var(--bp-wide)) {
  .dashboard { grid-template-columns: 1fr 320px; }
}
```

```css
/* ✅ GOOD: the wrapper is the container, the card is styled */
.card-slot { container-type: inline-size; }
@container (min-width: 420px) {
  .card { display: flex; }
}

/* ✅ GOOD: a literal value */
@media (min-width: 1024px) {
  .dashboard { grid-template-columns: 1fr 320px; }
}
```

**Why it matters:** Neither version raises an error. The build passes, the narrow layout shows at every width, and an agent reports the work as finished. Look at a wide window as well as a narrow one before you agree.

### 3. Choosing the markup in JavaScript
**Mistake:** Reading the window's width and rendering one of two components.

```jsx
// ❌ BAD: two trees, chosen by a number read once
const isMobile = window.innerWidth < 768;

return isMobile ? <MobileNav items={items} /> : <DesktopNav items={items} />;
```

```jsx
// ✅ GOOD: one tree, arranged by the stylesheet
return (
  <nav className="site-nav">
    <NavLinks items={items} />
  </nav>
);
```

**Why it matters:** The server has no `window`, so the first version fails when the page is rendered there. It does not notice when a tablet is turned. And every later change to the navigation has to be made twice. Use `matchMedia` when the work differs, such as a map you do not want to load on a phone, and leave the arrangement to CSS.

### 4. Hiding what did not fit
**Mistake:** Answering "fix the horizontal scroll on mobile" by removing the evidence.

```css
/* ❌ BAD: the scrollbar goes, and so does the last filter */
.layout { overflow: hidden; }

@media (max-width: 767px) {
  .sidebar { display: none; }
}
```

```css
/* ✅ GOOD: the row wraps, and the sidebar moves below the list */
.filters { flex-wrap: wrap; }

.dashboard { display: grid; }
@media (min-width: 1024px) {
  .dashboard { grid-template-columns: minmax(0, 1fr) 320px; }
}
```

**Why it matters:** Someone on a phone, or zoomed in on a desktop, loses a control and is not told. It also defeats the width check: with `overflow: hidden` on a wrapper the page reports that it fits. Give the agent the element that is too wide, not the symptom.

## Quick Quiz

{% include quiz.html id="rwd-1"
   question="At 320px a row of three filter buttons makes the page scroll sideways. What do you try first?"
   options="A|A media query at 320px that makes the buttons smaller;;B|<code>flex-wrap: wrap</code> on the row;;C|<code>overflow-x: hidden</code> on the layout, so that the page stops scrolling;;D|A separate filter component for phones"
   correct="B"
   explanation="The row is the wrong shape for its content at more widths than 320, and a longer label would move the problem. A row that may wrap fits all of them without a query. Hiding the overflow makes the last button unreachable." %}

{% include quiz.html id="rwd-2"
   question="The same card is in the main column and in a 320px side column of a 1400px window. It should be side by side in one and stacked in the other. What decides?"
   options="A|A media query in the card, with a higher breakpoint;;B|A <code>compact</code> prop that each page has to remember to pass;;C|A media query in the page that restyles the card in the side column;;D|A container query against the element that wraps the card"
   correct="D"
   explanation="The window is 1400px wide for both cards, so a media query gives both the same answer. Only the space around each card differs. A prop works until somebody moves the card or changes the column." %}

{% include quiz.html id="rwd-3"
   question="An agent writes a container query and some spacing for a chota template. Every size comes out too small. Which missing fact explains it?"
   options="A|The root font size is 62.5%, so 1rem is 10px;;B|The <code>container-type</code> of the element around it;;C|The breakpoints that chota uses for its own grid classes;;D|The 370px cap on the <code>Layout</code> column"
   correct="A"
   explanation="The agent converted from 16px. The 62.5% is set inside the chota package, and nothing in src/ui mentions it, so the rule file has to say it. In a media query the same 1rem would still be 16px." %}

{% include quiz.html id="rwd-4"
   question="An agent reports that a new page is responsive. Which evidence would you accept?"
   options="A|The component tests pass in jsdom;;B|The stylesheet has rules at 640, 768 and 1024px, all of them mobile-first;;C|The page is no wider than the window at 320, 768 and 1280px, with real data;;D|A screenshot of the page at 1280px"
   correct="C"
   explanation="Overflow is a number, and a script can measure it. jsdom does not compute layout, breakpoints in the source do not prove that anything fits, and one wide screenshot shows the width that was never in doubt." %}

{% include quiz.html id="rwd-5"
   question="What do you gain by writing the narrow layout first and adding to it with min-width?"
   options="A|Phones download only the rules they need, which makes the first paint faster;;B|Wide rules only add, so nothing has to be undone;;C|Tablets and phones no longer need to be tested;;D|Container queries become unnecessary"
   correct="B"
   explanation="The whole stylesheet is downloaded either way. The gain is that each rule reads as an addition: one column, then two. With max-width you write the wide layout first and then cancel it, property by property." %}

## References

- [CSS Conditional Rules Level 5: container queries](https://www.w3.org/TR/css-conditional-5/#container-queries), W3C working draft, October 2025
- [Media Queries Level 5: units](https://www.w3.org/TR/mediaqueries-5/#units), W3C working draft, February 2026: why `rem` in `@media` ignores your stylesheet
- [Understanding WCAG 1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html), W3C: where 320px comes from
- [Stop Treating CSS Container Queries Like Traditional Media Queries](https://www.smashingmagazine.com/2026/09/stop-treating-css-container-queries-traditional-media-queries/), Victor Ayomipo, Smashing Magazine, September 2026
- [CSS container queries](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Containment/Container_queries), MDN
- [Responsive Web Design](https://alistapart.com/article/responsive-web-design/), Ethan Marcotte, A List Apart, 2010: the article that named it
- [Template](template.html): the layer that owns the page's columns
- [Images](../server/images.html): how the browser picks a file for the space an image has
