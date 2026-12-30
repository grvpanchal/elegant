---
title: Theme
layout: doc
slug: theme
reviewed: 2026-12-29
---
# Theme

> - A short, closed list of named values: spacing, colours, animations, radii, fonts and shadows (SCARFS)
> - Components use the names; only the theme file knows the values
> - Dark mode is the same names with a second set of values

## Key Insight

A theme is the one file that gives your design values names, so components write `var(--color-primary)` and never the colour itself. Change the value and every screen follows. Give the names a second set of values and you have a dark mode, without opening a component.

For an agent, that list of names is an API, and there are two ways to break it. A raw `#3b48a6` is the visible one, because a search finds it. A name that sounds right and is not on the list, such as `var(--color-surface)`, is the quiet one. CSS reports no error, and the background is simply transparent.

## Detailed Description

### Where it lives

In every template the theme is one file: `src/ui/theme.css`, or `theme.js` for Material UI, which writes the CSS variables itself. It follows the [SCARFS pattern](https://medium.com/@grvpanchal/the-online-scarfs-pattern-and-its-evolution-to-web-components-c1e086df3000): the names stand in six groups, always in the order **s**pacing, **c**olours, **a**nimations, **r**adii, **f**onts, **s**hadows. So you know where to look for a value and where to add one, and each group has a page under **Foundation** in the template's Storybook.

Fourteen of the names in the seven chota templates belong to [chota](https://jenil.github.io/chota/), whose stylesheet reads them: nine colours, two grid sizes, a font size and two font families. Chota declares the same names on `:root` with its own values, so `theme.css` has to load after it. Sass variables would not do here: they are gone after the build, and nothing can switch them in the browser.

The theme sits below the [atoms](atom.html). Everything in `ui/` may use its names, and it depends on nothing in the app. The [store](../state/store.html) knows which theme is active, as the string `light` or `dark`. It never knows what a theme looks like.

Where Ionic reads a variable, the Stencil template uses Ionic's name for it. The shadcn templates use Tailwind, whose [`@theme` variables](https://tailwindcss.com/docs/theme) are this same list with a different spelling. The rule survives the tool: names in components, values in one place.

### Name the role, not the look

`--color-error` says what a colour is for, so it stays true when the value changes. Chota's greys show the other choice. In the dark theme `--color-grey` becomes `#ccc` and `--color-darkGrey` becomes `#777`, so the word in the name no longer tells you what you will get.

Keep names you inherit from a library, because its CSS reads them. Name the ones you add by role. Two layers are usually enough: the brand's raw values, and role names that components read. A third layer for one component, such as `--card-border`, earns its place only when somebody outside the component has to set it, as the host of a [widget](../server/widget.html) does.

### A dark theme is a set of decisions

`body.dark` in the chota templates overrides five of chota's fourteen names. The other nine keep their light value, and that is a decision too. `--color-primary` is one of them. It works as the fill behind white button text, at 7.9:1. As the colour of a plain link on the black page it reaches 2.7:1, where WCAG asks for 4.5:1.

One name is doing two jobs there. When no single value can do both in both themes, split the role. The Stencil example below shows how.

### Who picks the theme

The active theme is [state](../state/state.html), and one container turns it into a class. The templates start light. They do not read the system preference or remember a choice. When you add that, plan for three settings: system, light and dark.

A saved choice also has to be applied before the first paint, by a small inline script in the [index file](../server/index-file.html). A class set in an effect arrives after the wrong colours are already on screen. The practice question [Build a theme toggle with no flash](../practice/theme-toggle.html) works through it.

### What an agent gets wrong here

Many design systems have a `--color-border` and a `--spacing-md`, so an agent that has not read your file will write them. Neither exists in the chota templates: a border is `--color-lightGrey`, and the spacing steps are `--spacer-1` to `--spacer-5`. If your rule says "use spacing tokens" and the file has none, you have asked for invention.

Alice Moore [describes this happening](https://www.builder.io/blog/how-to-make-ai-agents-follow-your-design-system): with a spacing check switched on before the spacing tokens were finished, agents made up token names. So complete the list for one category, colour first, and only then enforce it.

### When a CSS file is not enough

For one web app, `theme.css` is the source of truth. Once an iOS app, an Android app or a design tool needs the same values, keep them in a neutral file and generate the CSS. The Design Tokens Community Group published the first stable version of that format in October 2025.

## Code Examples

### Basic Example: the tokens and the switch across frameworks

The values are the same in all seven chota templates:

```css
/* templates/chota-react-redux/src/ui/theme.css */
:root {
  /* Spacing */
  --spacer-1: 0.5rem;
  --spacer-2: 1rem;
  --spacer-3: 1.5rem;
  --spacer-4: 2rem;
  --spacer-5: 5rem;
  --grid-gutter: 2rem;
  --grid-maxWidth: 120rem;

  /* Colors */
  --bg-color: #ffffff;
  --bg-secondary-color: #f3f3f6;
  --color-primary: #3b48a6;
  --color-lightGrey: #d2d6dd;
  --color-grey: #747681;
  --color-darkGrey: #3f4144;
  --color-error: #d43939;
  --color-success: #28bd14;
  --color-skeleton: hsl(200, 20%, 80%);
  --color-skeleton-light: hsl(200, 20%, 95%);

  /* Animations */
  --animate-duration: 1s;
  --animate-delay: 0s;
  --animate-repeat: infinite;

  /* Radii */
  --base-radius: 4px;

  /* Fonts */
  --font-size: 1.6rem;
  --font-color: #333333;
  --font-family-sans: sans-serif;
  --font-family-mono: monaco, "Consolas", "Lucida Console", monospace;

  /* Shadows */
  --elevation-1: 0 1px 3px var(--color-grey);
}

body.dark {
  --bg-color: #000;
  --bg-secondary-color: #131316;
  --font-color: #f5f5f5;
  --color-grey: #ccc;
  --color-darkGrey: #777;
  --color-skeleton: hsl(200, 20%, 20%);
  --color-skeleton-light: hsl(200, 20%, 30%);
  --elevation-1: 0 1px 3px var(--color-grey); /* again, to pick up the grey above */
}
/* ... */
```

A container that draws nothing keeps the class in step with the store:

{::nomarkdown}<div class="code-tabs">{:/}

React
```js
// templates/chota-react-redux/src/containers/ConfigContainer.js
import { useEffect } from "react";
import { useSelector } from "react-redux";
export default function ConfigContainer() {
  const configData = useSelector((state) => state.config);
  useEffect(() => {
    const bodyClass = document.body.classList;
    configData.theme === 'dark'
      ? bodyClass.add("dark")
      : bodyClass.remove("dark");
  }, [configData.theme]);
  return null;
}
```

Angular
```ts
// templates/chota-angular-ngrx/src/containers/ConfigContainer.ts
// ...
@Component({
  selector: 'app-config-container',
  standalone: true,
  template: '',
})
export default class ConfigContainerComponent implements OnInit, OnDestroy {
  private sub = new Subscription();

  constructor(private store: Store<AppState>) {}

  ngOnInit() {
    this.sub = this.store.select(getTheme).subscribe((theme) => {
      if (theme === 'dark') {
        document.body.classList.add('dark');
      } else {
        document.body.classList.remove('dark');
      }
    });
  }

  ngOnDestroy() {
    this.sub.unsubscribe();
  }
}
```

Vue
```js
// templates/chota-vue-pinia/src/containers/ConfigContainer.vue
// ...
export default defineComponent({
  // ...
  watch: {
    'configData.config.theme': {
      /* istanbul ignore next */
      handler(newVal, oldVal) {
        const bodyClass = document.body.classList;
        if (newVal !== oldVal) {
          if (newVal === 'dark') {
            bodyClass.add("dark");
          } else {
            bodyClass.remove("dark");
          }
        }
      },
      deep: true
    }
  }
})
```

Web Components
```js
// templates/chota-wc-saga/src/containers/ConfigContainer.js
// ...
export default class ConfigContainer extends connect(store)(LitElement) {
  static get properties() {
    return {
      theme: { type: String },
    };
  }
  stateChanged(state) {
    const configData = state.config;
    this.theme = configData.theme;
    const bodyClass = document.body.classList;
    configData.theme === 'dark'
      ? bodyClass.add("dark")
      : bodyClass.remove("dark");
  }
  render() {
    return html``;
  }
}
```

{::nomarkdown}</div>{:/}

Each one reads a string and sets a class. CSS does the rest, for every rule that uses a token.

- **Shadow DOM.** Custom properties inherit through shadow roots, so tokens need no wiring in a web component. Class selectors do not cross. That is why the Lit template copies the document's stylesheets into each shadow root with `useComputedStyles`.
- **Images.** A custom property cannot reach inside an `<img>`. `IconButton` draws its icon as an SVG data URL, so it has to read the theme name in JavaScript. An inline SVG with `stroke="currentColor"` would not need to.

### Practical Example: one colour, two jobs

The Stencil template keeps the brand colour for fills and adds a role for text and thin lines:

```css
/* templates/stencil-wc-saga/src/ui/theme.css */
/* ... */
:root,
.ion-palette-dark {
  /* ... */
  --ion-color-primary: #3b48a6;
  /* ... */

  /* Primary for text and thin lines. On a dark page #3b48a6 is too dim to
     read, so there it is a lighter tint of the same colour. */
  --app-accent: #3b48a6;
  /* ... */
}

.ion-palette-dark {
  --app-accent: #a9b1ee;
}
```

```css
/* templates/stencil-wc-saga/src/ui/atoms/Link/Link.style.css */
/* ... */
ion-router-link {
  --color: var(--app-accent);
  text-decoration: underline;
}
```

On Ionic's Material dark page (`#121212`) the brand colour reaches 2.4:1 and the accent 9.1:1. The comment matters as much as the value. Without it, the next person or agent to tidy the file merges two tokens that look like duplicates in the light theme.

### Advanced Example: both values on one line

No template does this yet. `light-dark()` holds the two values side by side and picks one from `color-scheme`:

```css
:root {
  color-scheme: light dark; /* follow the system */
  --bg-color: light-dark(#ffffff, #000000);
  --font-color: light-dark(#333333, #f5f5f5);
  --color-accent: light-dark(#3b48a6, #a9b1ee);
}

/* the user's own choice wins */
:root.light { color-scheme: light; }
:root.dark { color-scheme: dark; }
```

The system setting now works without JavaScript. For the user's own choice, the class goes on `<html>`, not on `<body>` as in the containers above. Set `color-scheme: dark` on one panel, and every token used inside it resolves to its dark value. And a missing dark value can no longer hide in another block, because whoever adds a colour has to write both. The function has been [Baseline Widely available](https://webstatus.dev/features/light-dark) since November 2026. Check your support range first if you serve older browsers.

## Context Engineering

A theme file is short enough to show in full, so never describe it. The thing to control is which names the agent has seen, and what it does when none of them fits.

### What the agent needs to see

| Context | Why it earns its place |
| --- | --- |
| `src/ui/theme.css` | Every name there is. Case counts: `--color-darkGrey`, not `--color-dark-grey` |
| `src/ui/atoms/Alert/` | Colour often comes from a chota class such as `bg-error`, not from new CSS |
| The design's values, already matched to names | "Border: `--color-lightGrey`" leaves nothing to guess |
| [`ui-theme`](/skills/ui-theme/SKILL.md) skill | Naming and dark theme rules, loaded when a theme file is open |

**Leave out** a design export full of hex values. Given hex, the agent writes hex. Do the matching first, or make it a separate step: ask which token fits each value, read the answer, then ask for the CSS. Leave out token files from other projects for the same reason.

### A rule worth writing down

```markdown
## Theme (src/ui/theme.css)
- Colour, spacing, corners, shadows and timing in ui/ come from a theme.css custom property or a chota class.
- Use only names defined in theme.css. They are case sensitive.
- If no name fits, stop and say what is missing. No raw value, no fallback.
- Name new tokens by role (--color-warning), never by look (--color-orange).
- A new colour gets its light and its dark value in the same change.
- No theme === "dark" to choose a colour. IconButton is the one exception.
- Text has a contrast of at least 4.5:1 in both themes.
```

### How to check the result

- **Raw colours.** This prints nothing in any template. A line is a failed review:

  ```bash
  grep -rnE "#[0-9a-fA-F]{3,8}\b|(rgb|hsl)a?\(" src/ui --include='*.style.*'
  ```

- **Invented names.** This lists every name used in `src/ui` that `theme.css` does not define. It prints nothing in the chota templates. In the Stencil one it prints `--ion-color-medium` and `--ion-default-font`, which Ionic defines:

  ```bash
  comm -13 \
    <(grep -hoE -- '--[A-Za-z0-9-]+:' src/ui/theme.css | tr -d : | sort -u) \
    <(grep -rhoE 'var\(--[A-Za-z0-9-]+' src/ui | sed 's/var(//' | sort -u)
  ```

- **The other theme.** In a chota template, run `document.body.classList.toggle('dark')` in the console and look for what did not change. Whatever stays light is not using the theme.
- **Contrast.** In the DevTools colour picker, text shows at least 4.5:1 in both themes. A check in light only is half a check.

## Common Mistakes

### 1. A token that does not exist
**Mistake:** Using a name that sounds like a token without looking it up.

```css
/* ❌ BAD: neither name is in theme.css */
.card {
  background: var(--color-surface);
  border: 1px solid var(--color-border, #d2d6dd);
}
```

```css
/* ✅ GOOD: names copied from the file */
.card {
  background: var(--bg-secondary-color);
  border: 1px solid var(--color-lightGrey);
}
```

**Why it matters:** The first line leaves the card transparent, with nothing in the console. The second looks correct, which is worse. Its fallback is a raw value that no theme can change. A reviewer who sees `var(--` tends to read on.

### 2. A raw colour that is not hex
**Mistake:** Checking only for `#`, while the value is written as a function.

```css
/* ❌ BAD: a search for # finds nothing here */
@keyframes skeleton-loading {
  0% {
    background-color: hsl(200, 20%, 80%);
  }
  100% {
    background-color: hsl(200, 20%, 95%);
  }
}
```

```css
/* ✅ GOOD: templates/chota-react-redux/src/ui/skeletons/Skeleton/Skeleton.style.css */
@keyframes skeleton-loading {
  0% {
    background-color: var(--color-skeleton);
  }
  100% {
    background-color: var(--color-skeleton-light);
  }
}
```

**Why it matters:** Our own templates shipped the first version. In the dark theme the [skeleton](skeleton.html) pulsed almost white on a black page, until both colours got a name and a dark value. A new shade needs a name in `theme.css` too, and `color-mix()` can derive its value from two names that are already there.

### 3. Choosing colours in JavaScript
**Mistake:** Reading the theme name in a component to pick a value.

```jsx
// ❌ BAD: a private copy of both themes
const Badge = ({ children }) => {
  const { theme } = useAtomicContext();
  const style = { background: theme === "dark" ? "#131316" : "#f3f3f6" };
  return <span style={style}>{children}</span>;
};
```

```jsx
// ✅ GOOD: .badge { background: var(--bg-secondary-color); }
const Badge = ({ children }) => <span className="badge">{children}</span>;
```

**Why it matters:** The provider is right there in `utils`, so this is an easy pattern for an agent to pick up from `IconButton`. Every copy has to be found and edited when a value changes, and a third theme breaks all of them.

### 4. A dark theme that stops at your own CSS
**Mistake:** Changing your tokens and leaving the browser in light mode.

```css
/* ❌ BAD: text fields and checkboxes stay white */
body.dark {
  --bg-color: #000;
  --font-color: #f5f5f5;
}
```

```css
/* ✅ GOOD: the browser's own controls follow */
body.dark {
  color-scheme: dark;
  --bg-color: #000;
  --font-color: #f5f5f5;
}
```

**Why it matters:** Form controls and scrollbars take their default colours from `color-scheme`, not from your tokens. The chota templates leave it out, so in their dark theme the todo field is a white box on a black page. For the page's own scrollbar, set it on `<html>`, because the browser reads that one from the root element.

## Quick Quiz

{% include quiz.html id="theme-1"
   question="Generated CSS contains <code>background: var(--color-surface)</code>, and no stylesheet defines that name. What happens?"
   options="A|The build fails with an unknown variable error;;B|The background is transparent and nothing reports it;;C|The browser logs a warning and uses the nearest token;;D|The previous background rule for that element applies"
   correct="B"
   explanation="The browser finds out too late to fall back to an earlier rule, so the property takes its initial value. For a background that is transparent. Only a search or a careful look will find it." %}

{% include quiz.html id="theme-2"
   question="A design needs a warning colour and theme.css has none. What should your rule make the agent do?"
   options="A|Write the hex value and leave a TODO comment;;B|Use --color-error, since it is close enough;;C|Say which token is missing and stop;;D|Write var(--color-warning, #f5a623) so that it works either way"
   correct="C"
   explanation="A missing token is a design decision with a name, a light value and a dark value. The fallback version looks tidy and hides the gap, because the undefined name never shows up on screen." %}

{% include quiz.html id="theme-3"
   question="The primary colour is fine behind white button text, but links in the same colour are hard to read in the dark theme. What is the best fix?"
   options="A|Lighten the primary colour in the dark theme for buttons and links alike;;B|Make links bold in the dark theme;;C|Pick a link colour in JavaScript from the theme name;;D|Give link text its own role token with a lighter dark value"
   correct="D"
   explanation="One token is doing two jobs. Lightening it repairs the links and spoils the white text on the buttons. A second role lets each job have the value it needs." %}

{% include quiz.html id="theme-4"
   question="When is it reasonable for a component to read the theme name in JavaScript?"
   options="A|For an icon loaded through an &lt;img&gt;, where CSS cannot set the colour;;B|For a hover colour that differs between the two themes;;C|For any component that the designer drew twice, once per theme;;D|For a web component, because tokens stop at its shadow root"
   correct="A"
   explanation="CSS on the page cannot recolour what is inside an image file. Hover colours and redrawn components are ordinary token work, and custom properties do inherit into shadow roots." %}

{% include quiz.html id="theme-5"
   question="You want an agent to build a card from a design. Which context gives the most reliable colours?"
   options="A|A design export with the exact hex value of every layer;;B|<code>theme.css</code>, and the design's values matched to its names;;C|The rule &quot;always use design tokens&quot; and a screenshot"
   correct="B"
   explanation="Hex values in the context come out as hex values in the code. A rule without the list asks the agent to guess the names. The file and the matching leave neither gap." %}

## References

- [The online SCARFS pattern and its evolution to web components](https://medium.com/@grvpanchal/the-online-scarfs-pattern-and-its-evolution-to-web-components-c1e086df3000): the pattern that the templates' theme files follow
- [Design Tokens specification reaches first stable version](https://www.w3.org/community/design-tokens/2025/10/28/design-tokens-specification-reaches-first-stable-version/), Design Tokens Community Group, October 2025: a shared file format, published by a community group and not a W3C standard
- [How to Make AI Agents Follow Your Design System](https://www.builder.io/blog/how-to-make-ai-agents-follow-your-design-system), Alice Moore, June 2026: enforcing tokens with a linter, one category at a time
- [CSS Custom Properties for Cascading Variables](https://www.w3.org/TR/css-variables-1/), W3C: what "invalid at computed-value time" means for an undefined name
- [`light-dark()`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/color_value/light-dark) and [`color-scheme`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/color-scheme), MDN
- [Understanding contrast (minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), W3C: the 4.5:1 threshold and its exceptions
- [Atom](atom.html): the first level that reads these names
- [Accessibility](accessibility.html): what else a theme has to get right
