---
title: Images
layout: doc
slug: images
reviewed: 2026-12-24
---

# Images

> - A separate download that the page has to describe before it arrives
> - Four facts per image: shape, slot, urgency and meaning
> - None of the four is in the file name, so they get guessed

## Key Insight

An image on a web page is a separate file, fetched and placed by what its tag says about it: its shape, its slot, its urgency and its meaning. Get one wrong and the page still looks finished on your laptop. It shifts, stalls or goes silent for somebody else.

Those four facts have four different owners. The file knows its shape, the layout knows the slot, the page knows the urgency, and only a person knows why the picture is there. An agent asked to "add the image" usually gets a path and nothing more, so it fills in all four itself. Your work is to put the facts where it can read them.

## Detailed Description

### Where it sits

Every template has an `Image` [atom](../ui/atom.html) in `src/ui/atoms/Image/`. It draws one picture and decides nothing. It does not measure the screen, choose a file size or fetch a description. In the `chota-*` templates two atoms use it, `Alert` and `IconButton`, and both draw icons.

No template ships a photograph. So the templates show you the boundary, and the first real photograph you add is where the decisions below begin.

### Four facts, four owners

| Fact | Written as | Who knows it |
| --- | --- | --- |
| Shape | `width`, `height` | The file |
| Slot | `sizes` | The template or organism that lays it out |
| Urgency | `loading`, `fetchpriority` | The page: is it on the first screen? |
| Meaning | `alt` | Whoever chose the picture |

**Shape.** The browser turns the two numbers into a ratio and reserves the box before the file arrives. Without them the box starts at nothing, and the text below drops when the picture lands.

**Slot.** `srcset` lists the widths that exist. `sizes` says how wide the image will be drawn. The browser multiplies that by the screen's pixel density and picks a file, usually before it has any CSS to look at. An image that is always the same size, such as an avatar, needs only `1x` and `2x` in `srcset` and no `sizes`.

**Meaning.** The right words depend on why the picture is there. A photo of a bicycle is "Blue city bike, side view" in a shop and decoration, `alt=""`, behind a headline.

Shape and meaning belong to the picture, so store them with it. Let the API or CMS return one record, `{ src, alt, width, height }`, filled in when the file is uploaded. Slot and urgency belong to the place where it is used, so they stay in the markup there.

### When the browser finds it

The browser scans HTML as it arrives and requests every plain `<img>` it meets, without waiting for the stylesheet. Three things hide an image from that scan:

- **JavaScript draws it.** All the templates but `shadcn-next-zustand` render in the browser, so no image is requested before the bundle has run.
- **It is a CSS background.** The stylesheet has to arrive first.
- **It says `loading="lazy"`.** The browser needs the layout to know whether the image is near. In a Chromium test with a stylesheet delayed by 400 ms, the plain image was requested after 11 ms and the lazy one after 426 ms.

This decides your [Largest Contentful Paint](https://web.dev/articles/lcp), because on 76% of mobile pages the largest thing drawn is an image ([HTTP Archive](https://almanac.httparchive.org/en/2025/performance)). `fetchpriority="high"` moves a request up the queue. It cannot help with a request the browser does not know about yet. For that, render the tag in the HTML with [SSR](ssr.html) or [SSG](ssg.html), or preload it from the [index file](index-file.html), with `fetchpriority="high"` on the preload too.

### Who makes the files

Something has to produce each width: a build step, an image CDN that resizes from the URL, or a framework component such as `next/image` or Angular's `NgOptimizedImage`. Pick one and write its URL format down.

- **Format.** AVIF works in every current browser, and has been [Baseline widely available](https://webstatus.dev/features/avif) since July 2026. A plain `<img>` can point straight at it. Use `<picture>` when you support older browsers, or when a phone needs a different crop.
- **Caching.** Change the URL when the pixels change, with a hash or a version. Then the file can be cached for a year.
- **Placeholders.** A blurred preview is an extra on top of the reserved box, never a replacement for it. See [Skeleton](../ui/skeleton.html).

### Icons need no request

The `chota-*` templates keep their icons as text, in `src/utils/icons.js` or its Angular twin. `iconSrc(name, size, color)` returns the SVG as a `data:` URL, with its size and colour written inside. An SVG inside an `<img>` cannot inherit the page's text colour, which is why `IconButton` asks for a white one in the dark theme. If an icon has to follow the text around it, put the `<svg>` in the markup instead.

### What an agent gets wrong here

Ask for a responsive image and you get four tidy file names in `srcset`. Only one of those files was ever made, and on your desktop the browser picks it. A phone picks `hero-800.webp`, gets a 404 and shows a broken image, because the browser does not fall back to `src`.

Ask for "faster images" and `loading="lazy"` goes into the atom, since one edit covers every picture, including the one that must not wait. Both answers follow from what the agent was shown: a path and an atom, with no list of widths and no page.

## Code Examples

### Basic Example: the Image atom across frameworks

The same atom from five templates. Read it with one question: which attributes reach the real `<img>`?

{::nomarkdown}<div class="code-tabs">{:/}

React
```jsx
// templates/chota-react-redux/src/ui/atoms/Image/Image.component.jsx
export default function Image(props) {
    return (
        <img alt={props.alt} {...props} />
    );
}
```

Angular
```ts
// templates/chota-angular-ngrx/src/ui/atoms/Image/Image.component.ts
import { Component, Input } from '@angular/core';
import { iconSrc } from '../../../app/utils/icons';

@Component({
  selector: 'app-image',
  standalone: true,
  templateUrl: './Image.component.html',
  styleUrls: ['./Image.style.css'],
})
export default class ImageComponent {
  @Input() alt = 'Some Image';
  @Input() src = iconSrc('info', 24, '000000');
}
```

```html
<!-- Image.component.html -->
<img
  [attr.src]="src"
  [attr.alt]="alt"
/>
```

Vue
```vue
<!-- templates/chota-vue-pinia/src/ui/atoms/Image/Image.component.vue -->
<template>
  <img :alt="alt" :src="src" :class="getImageClass()" />
</template>
<script>
import { defineComponent } from 'vue'

export default defineComponent({

  props: ['alt', 'class', 'src'],
  methods: {
    getImageClass() {
      return `${this.class}`;
    }
  },
})
</script>

<style scoped src="./Image.style.css"></style>
```

Web Components
```js
// templates/chota-wc-saga/src/ui/atoms/Image/Image.component.js
import { html } from "lit"

export default function Image(props) {
    return html`
        <img alt=${props.alt} src=${props.src} />
    `;
}
```

Stencil
```tsx
// templates/stencil-wc-saga/src/ui/atoms/Image/Image.component.tsx
import { Component, Prop, h } from '@stencil/core';
import '../../../utils/ionic';

/** Loads when it scrolls into view. */
@Component({
  tag: 'app-image',
  styleUrl: 'Image.style.css',
  shadow: true,
})
export class AppImage {
  @Prop() src!: string;
  @Prop() alt = '';

  render() {
    return <ion-img src={this.src} alt={this.alt}></ion-img>;
  }
}
```

{::nomarkdown}</div>{:/}

- **React and Vue pass everything on.** React spreads its props. Vue hands undeclared attributes to the root element, which is the `<img>`. `width`, `srcset` and `loading` work without touching the atom.
- **Angular and Lit pass on two.** `<app-image loading="lazy">` puts the attribute on the wrapper and no further. Nothing fails and nothing happens. Declare each attribute you need before you use it.
- **Stencil is always lazy.** `ion-img` waits until it is on screen: fine in a list, wrong for a hero. Ionic 9 has deprecated it in favour of a native `<img loading="lazy">`.

### Practical Example: one record, two places

A hero and a product card can use the same picture. The record brings shape and meaning, and each place adds its own slot and urgency.

```jsx
// Image service: ?w= accepts these widths and no others
const WIDTHS = [400, 800, 1200, 2400];
const srcSet = (src) => WIDTHS.map((w) => `${src}?w=${w} ${w}w`).join(", ");

// photo comes from the API: { src, alt, width, height }
const Hero = ({ photo }) => (
  <Image
    src={`${photo.src}?w=1200`}
    srcSet={srcSet(photo.src)}
    sizes="100vw"
    width={photo.width}
    height={photo.height}
    alt={photo.alt}
    fetchPriority="high"
  />
);

const Card = ({ photo }) => (
  <Image
    src={`${photo.src}?w=400`}
    srcSet={srcSet(photo.src)}
    sizes="auto, 320px"
    width={photo.width}
    height={photo.height}
    alt={photo.alt}
    loading="lazy"
  />
);
```

A lazy image is requested after layout, so the browser can measure the slot itself. That is what `sizes="auto"` asks for. Chrome, Edge and Firefox support it, and Safari since version 27. Older browsers skip `auto` and read the `320px`.

React spells the attributes `srcSet` and `fetchPriority`. In Next.js 16, `priority` on `next/image` is deprecated: use `preload`, or `loading="eager"` with `fetchPriority="high"`.

### Advanced Example: a different crop on a phone

`srcset` offers one picture at several sizes. `<picture>` offers different pictures. A wide team photo is unreadable at 390 pixels, so the phone gets a square cut from the middle:

```html
<picture>
  <source media="(max-width: 640px)"
          srcset="/img/team-square-800.avif" width="800" height="800">
  <img src="/img/team-wide-1600.avif" width="1600" height="600"
       alt="The support team at their desks in Pune">
</picture>
```

The `<source>` carries its own `width` and `height` because the shape has changed, and the browser reserves the right box for each. There is one `alt`, so it has to be true of both crops.

## Context Engineering

For most components the agent's best guide is a finished sibling. An image has none that helps: the facts it needs are in the API, the stylesheet, the page and somebody's head.

### What the agent needs to see

| Context | Why it earns its place |
| --- | --- |
| The type of the image record | Gives `alt`, `width` and `height` a source other than guesswork |
| The widths your image service makes, and one working URL | Without them the file names in `srcset` are invented |
| The CSS of the slot | `sizes` repeats a width that is written there |
| `src/ui/atoms/Image/Image.component.jsx` | Shows which attributes reach the `<img>` |
| [`server-images`](/skills/server-images/SKILL.md) skill | The defaults, loaded when an image file is open |

Then say in the task whether the image is on the first screen. No file states that.

**Leave out** encoded pictures: `data:` URLs, base64 placeholders and the path data in `src/utils/icons.js`. They are long runs of characters that say nothing about the task. Leave out the hero's markup too when the task is a list, because `fetchpriority="high"` gets copied along with the rest.

### A rule worth writing down

```markdown
## Images
- Image data is one record: { src, alt, width, height }. If a field is missing, ask.
- alt is required and comes from the record. Decorative images say alt="".
- srcset uses only the widths our image service makes: 400, 800, 1200, 2400.
- Every srcset with w widths has a sizes that matches the CSS of its slot.
- loading="lazy" is set where the image is used, never as a default in the atom.
- At most one image per page has fetchpriority="high". It is never lazy.
- CSS for img pairs max-width: 100% with height: auto.
- Icons go through iconSrc() in src/utils/icons.js.
```

### How to check the result

- **Files.** Load the page at 390 and at 1440 pixels wide with the Network panel filtered to images. Every row is a 200, and the widths in the names fit the slot.
- **First screen.** In the DevTools Performance panel, "LCP request discovery" should pass all three checks: high priority, found in the HTML, not lazy. Aim for an LCP of 2.5 seconds or less.
- **Size and shape.** "Improve image delivery" in the same panel names files larger than their slot. Cumulative Layout Shift stays at 0.1 or below.
- **Words.** List every `alt` and read each one next to what the picture does:

  ```bash
  grep -rn 'alt=' src/ui --include='*.component.jsx'
  ```

  In `chota-react-redux` this prints six lines, three of them literal text. When this page was reviewed, the same search over the `.vue` files in `chota-vue-pinia` found `alt="variant"`: one missing colon, and a screen reader says the name of the variable.

## Common Mistakes

### 1. Lazy by default in the atom
**Mistake:** Putting the attribute in the shared component so that every image gets it.

```jsx
// ❌ BAD: the hero goes through this atom too
export default function Image({ loading = "lazy", ...props }) {
  return <img loading={loading} {...props} />;
}
```

```jsx
// ✅ GOOD: the atom passes on, the place decides
<Image {...hero} fetchPriority="high" />
<Image {...thumbnail} loading="lazy" />
```

**Why it matters:** About 16% of pages lazy-load the very image their LCP is measured on ([HTTP Archive](https://almanac.httparchive.org/en/2025/performance)). A default hides it well, because the word "lazy" does not appear in the code you review.

### 2. A `srcset` without `sizes`
**Mistake:** Listing the widths and leaving out how wide the image is drawn, or copying `100vw` from the hero.

```html
<!-- ❌ BAD: the browser assumes the image fills the window -->
<img src="/bike-800.avif" alt="Blue city bike, side view" width="1200" height="600"
     srcset="/bike-400.avif 400w, /bike-800.avif 800w, /bike-2400.avif 2400w">
```

```html
<!-- ✅ GOOD: the card is 320px wide, and the tag says so -->
<img src="/bike-800.avif" alt="Blue city bike, side view" width="1200" height="600"
     srcset="/bike-400.avif 400w, /bike-800.avif 800w, /bike-2400.avif 2400w"
     sizes="320px">
```

**Why it matters:** In Chromium, with a 1440px window and a 320px card, the first version downloads the 2400px file and the second the 400px one. They look the same on screen. All that markup was written to save bytes, and one missing attribute turns it off.

### 3. Dimensions that meet the wrong CSS
**Mistake:** Adding `width` and `height` as every guide says, and not looking at the `img` rule they land on.

```css
/* ❌ BAD: the width shrinks to fit, the height attribute still counts */
img { max-width: 100%; }
```

```css
/* ✅ GOOD: the attributes give the ratio, the CSS gives the size */
img { max-width: 100%; height: auto; }
```

**Why it matters:** The first line is what chota ships, so it reaches the images in the React, Vue and Angular templates. A 1200 by 600 image in a 374px column is drawn 374 by 600: squashed on a phone, and correct only where the column is at least 1200px wide. With `height: auto` it is 374 by 187.

### 4. Words borrowed from the nearest string
**Mistake:** Filling `alt` with the file name, the component's name or a default.

```jsx
// ❌ BAD: the attribute is there, the information is not
<Image src={product.photo.src} alt="product" />
```

```jsx
// ✅ GOOD: written by someone who knew why it is there
<Image {...product.photo} />
// photo.alt: "Blue city bike with a front basket, side view"
```

**Why it matters:** A scanner reports a missing `alt`. It accepts a useless one, so a filler value removes the warning you had. The Angular atom above has one built in: leave out `alt` and it announces "Some Image". See [Accessibility](../ui/accessibility.html) for icons that are buttons.

## Quick Quiz

{% include quiz.html id="images-1"
   question="An agent has the image file and nothing else. Which fact can it get right without asking?"
   options="A|The <code>alt</code> text the page needs;;B|The <code>width</code> and <code>height</code>;;C|The <code>sizes</code> value;;D|Whether it should be lazy"
   correct="B"
   explanation="The shape is in the file. The slot is in the layout, the urgency depends on the page, and the right words depend on why somebody put the picture there." %}

{% include quiz.html id="images-2"
   question="A client-rendered page has <code>fetchpriority=&quot;high&quot;</code> on its hero image, and the hero still starts loading late. What helps most?"
   options="A|Adding <code>loading=&quot;eager&quot;</code> to the image as well;;B|Converting the file from WebP to AVIF at the same size;;C|Putting the tag or a preload in the HTML"
   correct="C"
   explanation="The browser cannot prioritise a request it has not found. Eager is already the default, and a smaller file still waits for the bundle to run before anybody asks for it." %}

{% include quiz.html id="images-3"
   question="A generated <code>srcset</code> works on your laptop. On a phone the image is broken. What do you check first?"
   options="A|Whether the smaller files exist;;B|Whether the phone supports <code>srcset</code>;;C|Whether <code>src</code> comes before <code>srcset</code> in the tag;;D|Whether the image is lazy"
   correct="A"
   explanation="The phone usually picks a different candidate from your laptop. If that file was never made, the request is a 404, and the browser does not fall back to <code>src</code>." %}

{% include quiz.html id="images-4"
   question="A 320px card has a <code>srcset</code> of 400w, 800w, 1200w and 2400w, and no <code>sizes</code>. The window is 1440px wide on an ordinary screen. Which file is downloaded?"
   options="A|400w;;B|800w;;C|1200w;;D|2400w"
   correct="D"
   explanation="Without <code>sizes</code> the browser assumes the image fills the window, so it looks for at least 1440 pixels. Only the 2400w file has that many. The card's real width never enters the choice." %}

{% include quiz.html id="images-5"
   question="You ask an agent to add photos to a product list. What is the most useful thing to add to its context?"
   options="A|The finished hero section, as an example of a fast image on this site;;B|The photo record's type and the widths the CDN serves;;C|A base64 preview of each photo"
   correct="B"
   explanation="These two replace the guesses in <code>alt</code>, <code>width</code>, <code>height</code> and <code>srcset</code>. The hero is urgent and full width, and a list photo is neither. Base64 is long and carries no decision." %}

## References

- [Images](https://html.spec.whatwg.org/multipage/images.html), HTML Standard: how a file is chosen, and what `alt` has to say
- [Web Almanac 2025: Performance](https://almanac.httparchive.org/en/2025/performance), HTTP Archive, January 2026: how often LCP images are lazy, prioritised or preloaded
- [LCP request discovery](https://developer.chrome.com/docs/performance/insights/lcp-discovery), Chrome for Developers, October 2025
- [Using responsive images in HTML](https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Responsive_images), MDN
- [An alt Decision Tree](https://www.w3.org/WAI/tutorials/images/decision-tree/), W3C Web Accessibility Initiative
- [`<img>`](https://react.dev/reference/react-dom/components/img), React documentation: which images React preloads when it renders on the server
- [Responsive Web Design](../ui/rwd.html): where the width of the slot is decided
- [SEO](seo.html): what search engines take from the same page
