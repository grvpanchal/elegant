---
title: Localization
layout: doc
slug: localization
reviewed: 2026-12-29
---

# Localization

> - Words, formats and direction are data that a component receives
> - A message is a whole sentence, with its plural forms inside it
> - English always looks right, so test with a language you made up

## Key Insight

Localisation keeps everything that changes with language or region, such as words, plurals, dates and direction, as data outside your components. A component that receives its words can speak any language. A component that contains them speaks English, whatever the rest of the app supports.

The drift comes one literal at a time and nobody sees it. A "Save" typed into JSX looks the same on screen as a "Save" that came from the catalogue, and the same tests pass. So decide where words live while the app still has one language, and write the decision where an agent will read it.

## Detailed Description

Two jobs share the name. Internationalisation is the work you do once in code: words behind keys, formats through `Intl`, a layout that can mirror. Localisation is the work you repeat per language: translating, and having someone check it. You can verify the first in code. For the second you need a person who reads the language.

### Where the words live

`chota-react-saga` has a file for them: `src/constants/translations/EN.js`, one object of keys and English text. It is plain data and imports nothing. A [container](container.html) should read it and pass finished text down next to the data and the events. Components in `ui/` then get a label the way they get a click handler: as a prop.

Many apps call the library's `t()` inside the component instead. That saves passing labels down through three levels. The price is that every story and test of that component needs the library's provider. Choose one of the two and write it down, because a mix is the hardest to search.

Name a key after its use, not after the word. "Open" on a button is a verb and "Open" on a ticket is a state. German needs `Öffnen` for one and `Offen` for the other, so they are two keys, even while the English is the same.

### Four values that look like one

Setting the language is not setting the region. Four things vary, and each has its own owner:

| Value | Who owns it |
| --- | --- |
| Language, such as `es` or `es-MX` | The URL, or the user's setting |
| Direction, `ltr` or `rtl` | Follows from the language |
| Currency | The price |
| Time zone | The reader or the event |

A French speaker in Tokyo who pays in dollars is an ordinary user. Code that derives all four from `fr` gets two of them wrong.

### The URL carries the language

For a page that anyone can open, put the language in the path: `/es/about`. It can be shared and cached, and it can be crawled. [Google recommends](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites) a separate URL per language over cookies or browser settings. Its crawler sends no `Accept-Language` header, so a page that switches on that header alone is crawled in your default language. The `hreflang` links between versions belong to [SEO](seo.html).

Guess once. On the bare `/`, use the saved choice, then the header, then your default, and redirect. Never redirect a URL that already names a language, because someone chose it.

The server needs the answer before its first byte, since `lang`, `dir` and every word depend on it. It cannot read `localStorage`. A choice kept only there shows the default language first and then swaps, even with [server rendering](ssr.html). Behind a login, a setting in the [store](../state/store.html) is enough. Just don't keep two copies: if the URL has the language, everything else reads it from there.

### A message is a whole sentence

Languages disagree about word order and about counting. English has two plural forms, Russian four, Arabic six and Japanese one, and Unicode's locale data, the [CLDR](https://www.unicode.org/cldr/charts/latest/supplemental/language_plural_rules.html), lists the rules for each. The names mislead: Russian uses its `one` form for 1, and also for 21 and 31. So the choice of form belongs inside the message, where a translator can make it.

{% raw %}

Pick one message syntax and write its name down. ICU puts all forms in one string and marks a value with `{count}`. i18next puts each form in its own key, `items_one` and `items_other`, and marks a value with `{{count}}`. Mix them and nothing complains: in a test for this page, i18next 27 showed the text `{count} items` exactly like that, braces included.

{% endraw %}

### Direction and length belong to the layout

Arabic, Hebrew, Persian and Urdu run from right to left. Set `dir="rtl"` on `<html>` and write CSS in terms of start and end, and one stylesheet serves both directions. Arrows need to be mirrored, but check marks do not. Text that users type has a direction of its own, so put `dir="auto"` on the element that shows it.

Length is the other surprise. The W3C [quotes an average expansion of 200 to 300%](https://www.w3.org/International/articles/article-text-size) for English texts of up to ten characters, which covers most buttons. Let labels wrap or widen, and never fix the width of a box around a word.

### Load one language at a time

With two languages you can import both, as the first example below does. With ten, every visitor downloads nine catalogues they never read. Load each with `import()`, and write the loaders out by name, as in `{ es: () => import("./ES.js") }`. That list also tells everyone which languages exist.

A path built from a variable, such as `` import(`./translations/${lang}.js`) ``, makes Vite bundle every file that matches. In a trial build of the template's folder with Vite 8, its test came out in `dist` too, as a chunk of `EN.test.js`.

### What an agent gets wrong here

Ask for an empty state and you get an English sentence between two tags. The templates teach it. `TodoItems` contains "Nothing to display here. Carry on." and `TodoList` contains "Save" and "Add". `EN.js` has "Save" and "Add" as well, but only its own test imports it, so every example in use says: type the word.

Ask for a language switch and the second trap opens. Seven of the eight templates keep `lang: "en"` in their config state, and in `chota-react-saga` a passing test already sets it to `es`. An agent can wire a button to that, see green tests and report success. No component reads the value, so the screen stays English.

## Code Examples

### Basic Example: getting the words out of the component

This is the catalogue, and the component that ignores it:

```js
// templates/chota-react-saga/src/constants/translations/EN.js
const EN = {
  buttonAdd: "Add",
  buttonSave: "Save",
};

export default EN;
```

{% raw %}

```jsx
// templates/chota-react-saga/src/ui/organisms/TodoList/TodoList.component.jsx
// ...
      <AddTodoForm
        // ...
        placeholder="Add your task"
        isLoading={todoData.isActionLoading}
        buttonInfo={{
          label: todoData.currentTodoItem.text ? "Save" : "Add",
          variant: "primary",
        }} // TODO: Work on Labels Concept
      />
```

{% endraw %}

`AddTodoForm` is ready for any language, because its label and placeholder are props. The organism above it types the words. Two changes connect the ends:

```jsx
// TodoListContainer.jsx, with labels added
const catalogues = { en: EN, es: { ...EN, ...ES } };

// inside the component
const lang = useSelector((state) => state.config.lang);
const labels = catalogues[lang] ?? EN; // a language without a file

return <TodoList todoData={todoData} labels={labels} events={events} />;
```

```jsx
// TodoList.component.jsx
label: todoData.currentTodoItem.text ? labels.buttonSave : labels.buttonAdd,
```

Spreading `EN` first is the fallback: a key that Spanish lacks shows in English instead of a blank button. `ConfigContainer`, which applies the theme class today, is also the place to set `lang` and `dir` on `<html>`.

### Practical Example: one message, three languages

The caller passes a number and never looks at it:

```js
import { IntlMessageFormat } from "intl-messageformat";

const tasksLeft = {
  en: "{count, plural, one {# task left} other {# tasks left}}",
  ru: `{count, plural, one {Осталась # задача} few {Осталось # задачи}
    many {Осталось # задач} other {Осталось # задачи}}`,
  ja: "残りのタスク：{count}件",
};

const say = (locale, count) =>
  new IntlMessageFormat(tasksLeft[locale], locale).format({ count });

say("en", 21); // "21 tasks left"
say("ru", 21); // "Осталась 21 задача"
say("ru", 3);  // "Осталось 3 задачи"
say("ja", 21); // "残りのタスク：21件"
```

In Russian the verb changes together with the noun, and in Japanese the number comes at the end. No amount of code around the word "task" could do that. For "Nothing left" at zero, add `=0 {Nothing left}` to the message. English has no `zero` form, so a `zero {...}` branch in this message would never be used.

### Advanced Example: the server picks the language once

A Next.js 16 app, with one entry per language and a redirect that runs on the bare path only:

```ts
// i18n/locales.ts
export const locales = {
  en: { dir: "ltr", load: () => import("./en.json") },
  es: { dir: "ltr", load: () => import("./es.json") },
  ar: { dir: "rtl", load: () => import("./ar.json") },
} as const;

export type Locale = keyof typeof locales;
export const isLocale = (value = ""): value is Locale => Object.hasOwn(locales, value);
```

```ts
// proxy.ts
import { NextResponse, type NextRequest } from "next/server";
import { match } from "@formatjs/intl-localematcher";
import Negotiator from "negotiator";
import { isLocale, locales } from "./i18n/locales";

export function proxy(request: NextRequest) {
  const saved = request.cookies.get("locale")?.value;
  const asked = new Negotiator({ headers: Object.fromEntries(request.headers) })
    .languages()
    .filter((tag) => tag !== "*"); // "*" means no preference
  const lang = isLocale(saved) ? saved : match(asked, Object.keys(locales), "en");
  return NextResponse.redirect(new URL(`/${lang}`, request.url));
}

export const config = { matcher: "/" };
```

```tsx
// app/[lang]/layout.tsx
import { notFound } from "next/navigation";
import { isLocale, locales } from "../../i18n/locales";

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound(); // /about is not a language
  return (
    <html lang={lang} dir={locales[lang].dir}>
      <body>{children}</body>
    </html>
  );
}
```

The `filter` line is the one that gets left out. Without the header, `negotiator` answers `*`, and `match` throws a `RangeError` on it. Your browser always sends the header, so you never see it. Google's crawler does not, and gets an error in place of your home page.

## Context Engineering

An agent cannot tell from a component that the app has a second language. English is in front of it and works. What it needs is small: where words go, how a message is written, and which languages are on the list.

### What the agent needs to see

| Context | Why it earns its place |
| --- | --- |
| `src/constants/translations/EN.js` | The keys that exist, and how they are named |
| One container that passes `labels` | Shows where the lookup happens, so components stay free of it |
| One message with a plural | Settles the syntax better than the library's name |
| The list of languages | With Arabic on it, `margin-right` is a bug today |
| [`server-localization`](/skills/server-localization/SKILL.md) skill | The rules, loaded when a catalogue is open |

**Leave out** the catalogues for the other languages. With six files open, an agent fills in six, and in the diff its guess at Polish looks the same as a sentence that a translator checked. Let it write the English message and a comment for the translator, such as "verb, on the button that adds a task". Until the translation arrives, the fallback covers the gap.

### A rule worth writing down

{% raw %}

```markdown
## Text the user can read
- No words in src/ui. Text, placeholder, alt and aria-label arrive as props.
- Containers read the catalogue. Name a key after its use: buttonSave, not save.
- New text goes in EN.js only, with a comment for the translator. Leave other languages alone.
- Messages are ICU: {name}, {count, plural, ...}. Never {{count}}, never key_one and key_other.
- One sentence is one message. No joining of translated parts, no if on count or lang.
- Dates, numbers and money go through Intl. Currency comes with the price. Pass timeZone.
- State holds ids and error codes, never sentences.
- CSS says start and end, never left and right.
```

{% endraw %}

### How to check the result

- **Literals.** Search for text between tags and in the attributes people read. In `chota-react-saga` this prints eight lines. Three are `alt` texts on icon buttons, which you would not find by looking at the screen:

  ```bash
  grep -rnE '>[^<>{}=]*[A-Za-z]{2,}[^<>{}=]*</|(label|placeholder|alt|title|aria-label)[=:] *"[A-Za-z]' \
    src --include='*.js' --include='*.jsx' --exclude='*.test.*' --exclude='*.stories.*'
  ```

- **A made-up language.** The search misses words inside an expression, like `"Save" : "Add"`. So generate a catalogue from `EN` with each text wrapped as `[Save ~~~~~]`, and run the app in it. Text without brackets, apart from what the user typed, never went through the catalogue. A missing closing bracket means the box is too small.
- **Sides.** `grep -rnE '(margin|padding|border)-(left|right)|(float|text-align): *(left|right)' src --include='*.css'` prints three lines in the same template. All three are wrong in Arabic.
- **Catalogues.** A test compares each language with `EN`: no unknown keys, and the same names inside the braces. If a translation says `{nombre}` where the code passes `name`, `intl-messageformat` throws at run time.

## Common Mistakes

### 1. Building a sentence from parts
**Mistake:** Translating each word, and leaving the grammar in the code.

```js
// ❌ BAD: English order and English plurals, in every language
const noun = count === 1 ? t("task") : t("tasks");
const summary = `${count} ${noun} ${t("left")}`;
```

```js
// ✅ GOOD: the translator owns the sentence
const summary = t("tasksLeft", { count });
```

**Why it matters:** Every word in the first version is translated, so it passes a review by someone who reads only English. In Russian it says "21 tasks" where the grammar asks for "21 task", and the translator has no way to repair it from the catalogue.

### 2. Letting the language pick the currency
**Mistake:** Treating the money as part of the format.

```js
// ❌ BAD: €1,234.50 turns into ¥1,235
new Intl.NumberFormat(locale, {
  style: "currency",
  currency: locale === "ja" ? "JPY" : "EUR",
}).format(price.amount);
```

```js
// ✅ GOOD: the language changes the format, never the price
new Intl.NumberFormat(locale, {
  style: "currency",
  currency: price.currency,
}).format(price.amount);
```

**Why it matters:** `Intl` formats and never converts, so the first version offers the same number in a much cheaper currency. A missing `timeZone` fails in the same quiet way. For 23:30 UTC on 4 March, a server in UTC prints 4 March and a browser in Tokyo prints 5 March. In a server-rendered page that is also a hydration mismatch.

### 3. Storing words in state
**Mistake:** Putting the label next to the id, because the list is defined there. The templates do this too:

```js
// ❌ BAD: the store speaks English
// templates/chota-react-saga/src/state/filters/filters.initial.js
// ...
  {
    id: SHOW_COMPLETED,
    label: "Completed",
    selected: false,
  },
```

```js
// ✅ GOOD: ids in the store, words added in TodoFiltersContainer.jsx
const filtersData = filters.map((filter) => ({
  ...filter,
  label: labels[filter.id],
}));
```

**Why it matters:** The initial state is read once. Switch the language and the buttons change, while the filters stay as they were. Errors have the same problem: the saga stores `error.toString()`, and `Alert` shows "Unable to get Items" to everyone. Store a code such as `todo/load-failed`, and look up the sentence when you draw it.

### 4. Left and right in the stylesheet
**Mistake:** Naming a side of the screen when you mean the start or the end of the line.

```css
/* ❌ BAD: correct in one direction */
/* templates/chota-react-saga/src/ui/atoms/TodoItem/TodoItem.style.css */
/* ... */
.todo-item input {
  margin-right: var(--spacer-3);
  /* ... */
}

.todo-item .icon-buttons {
  float: right;
}
```

```css
/* ✅ GOOD: the same picture in English, mirrored in Arabic */
.todo-item input {
  margin-inline-end: var(--spacer-3);
}

.todo-item .icon-buttons {
  float: inline-end;
}
```

**Why it matters:** We drew this row in Chromium with `dir="rtl"`. The edit and delete buttons sat before the checkbox, and the gap was on the wrong side of it, so the text touched the box. The second version fixed both.

## Quick Quiz

{% include quiz.html id="localization-1"
   question="A Russian translator fills in the <code>one</code> form as &quot;Осталась 1 задача&quot;, with a typed 1 in place of <code>#</code>. What does a user with 21 tasks see?"
   options="A|The <code>other</code> form with the number 21;;B|An error, because the message has no <code>#</code>;;C|That 1 task is left;;D|The English message, through the fallback"
   correct="C"
   explanation="In Russian 21 belongs to the one form, as 1 and 31 do. The form names a grammar group, not the number 1, so every form that covers more than one number needs the placeholder." %}

{% include quiz.html id="localization-2"
   question="A product costs 49 euros. A customer switches the interface to Japanese. What should the price show?"
   options="A|¥49;;B|€49.00, formatted by the Japanese rules;;C|The yen amount, converted by <code>Intl.NumberFormat</code>;;D|49.00 without a symbol, until the customer picks a country"
   correct="B"
   explanation="The currency belongs to the price. Reading Japanese does not change what the shop charges, and Intl has no exchange rates. Charging in yen is a decision for the shop, made with a real yen price." %}

{% include quiz.html id="localization-3"
   question="An agent has to add an empty-state message to an app with six languages. What do you put in its context?"
   options="A|The English catalogue, and a container that passes labels;;B|All six catalogues, so that the feature is finished in one go;;C|The empty component and a screenshot of the design;;D|The message library's full documentation"
   correct="A"
   explanation="Those two show where the words go and how they reach the component. With all six catalogues it will write five translations that nobody has checked, and the diff will not say which ones they are." %}

{% include quiz.html id="localization-4"
   question="An agent added a language switch. The reducer test that sets <code>lang</code> to <code>es</code> passes. What tells you whether the switch works?"
   options="A|A second reducer test, for <code>fr</code>;;B|The Spanish file has as many keys as the English one;;C|The new value is visible in Redux DevTools;;D|Running the app in a bracketed test language and looking for bare text"
   correct="D"
   explanation="The other three can all be true while no component reads the value, which is the state the templates are in. Only the screen shows whether the words come from the catalogue." %}

{% include quiz.html id="localization-5"
   question="A public site stores the language in <code>localStorage</code> and swaps the text after loading. What is the main problem?"
   options="A|<code>localStorage</code> is too small for a catalogue;;B|The server has already sent the page in the default language;;C|<code>Intl</code> does not work before hydration"
   correct="B"
   explanation="The server cannot read localStorage, so crawlers, shared links and the first paint all get the default language. A path such as /es/ answers the question in the request itself." %}

## References

- [Tell Google about localized versions of your page](https://developers.google.com/search/docs/specialty/international/localized-versions), Google Search Central, updated September 2026: how `hreflang` links have to point at each other
- [Intl](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl), MDN, updated November 2026: number, date, plural and list formatting in the browser
- [Internationalization](https://nextjs.org/docs/app/guides/internationalization), Next.js documentation, updated December 2026
- [ICU message syntax](https://formatjs.github.io/docs/core-concepts/icu-syntax/), FormatJS documentation
- [Structural markup and right-to-left text in HTML](https://www.w3.org/International/questions/qa-html-dir), W3C
- [Text size in translation](https://www.w3.org/International/articles/article-text-size), W3C
- [SEO](seo.html): one URL per language, and how search engines connect them
- [Theme](../ui/theme.html): the same idea for colour, with names in components and values elsewhere
