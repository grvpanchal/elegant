---
title: Links
layout: doc
slug: links
reviewed: 2026-12-24
---

# Links and Navigation

> - A link goes somewhere, a button does something
> - The `href` is the contract: a new tab, a copied address and a crawler all read it
> - Move a choice into the URL and its control turns into a link

## Key Insight

A link is an `a` element with a real address in its `href`, so a person, a browser or a crawler can follow it without running your click handler. A router speeds up one way of using it, the plain click. Everything else still reads the address.

That makes a missing link hard to notice. A `div` or a `button` that calls `navigate()` passes every test that clicks, and it fails for the person who wants the page in a second tab. An agent told that "clicking this opens that" has met the request once the click works. The address is the part you have to ask for.

## Detailed Description

### Link or button?

Ask one question: **would it make sense to open this in a new tab?** If it would, there is a destination, and it needs an address.

| Control | Element | Why |
| --- | --- | --- |
| Open an order | Link | The order has its own page |
| Show page 2, sort by date | Link, if the URL holds it | The view can be shared |
| Filter kept in the store | Button | There is nothing to open |
| Delete, log out | Button | It changes something |
| Go to the list after saving | Neither | The container navigates when the request succeeds |

The third row describes the templates today. Their filter lives in the store, so a new tab always starts on "All". [State](../state/state.html) explains when to move such a value to the URL. Once it is there, the control has a destination, and the right element changes with it.

### Where the address comes from

Give the `Link` [atom](../ui/atom.html) an `href` to draw, and let the [container](container.html) work that `href` out, because it knows the route and the current search params. Nothing in between needs a click callback.

Let that one atom import the router's link, and let everything else import the atom. A change of router is then one file, and so is any rule about external addresses. The price is small: the atom's story needs a router around it. The templates have one page each, and only Angular and Next.js bring a router, so this is a decision for the app you build on them.

### What the router takes over, and what it drops

On a plain left click the [router](router.html) stops the browser, changes the URL and swaps the view. A normal page load would also announce the new title and move focus to the top of the document. After a client-side navigation, that is your job.

If you do nothing, focus does one of two things. It stays on the navigation link, so a screen reader has nothing new to say. Or the clicked link disappears with the old view, and focus falls back to `body`.

| Router | Link that keeps its `href` | `aria-current` on the current page |
| --- | --- | --- |
| React Router 8 | `<Link to>` | `NavLink` sets it |
| Vue Router 5 | `<RouterLink to>` | Set on an exact match |
| Angular 21 | `<a routerLink>` | `routerLinkActive` with `ariaCurrentWhenActive` |
| Next.js 16 | `<Link href>` | You set it |

Next.js also announces the new title. React Router and Angular leave both the focus and the announcement to you.

### Prefetching follows addresses too

A real `href` can be fetched before anybody clicks. In production Next.js does this for each `Link` that comes into view. React Router offers it in framework mode only, where it is off until you write `prefetch="intent"` (on hover or focus) or `"viewport"`. The gain is a faster click. The cost is requests for pages nobody opens, so a long list of links deserves a decision. [Prefetching hides latency](/blog/prefetching-hides-latency.html) compares the triggers.

This only works because following a link is a GET, and HTTP defines GET as safe: it must not change anything. A link to `/logout` breaks that promise, and a prefetch can sign the user out.

### Addresses you did not write

A profile's website or a `?next=` parameter is user input. Check that the first one starts with `https:`. [Attributes](../ui/attributes.html) shows which frameworks would let a `javascript:` address through. Accept the second only if it resolves to your own origin, or your login page forwards people to someone else's site.

### What an agent gets wrong here

The word in the ticket picks the element. "Add a button that takes the user to pricing" comes back as `<button onClick={() => navigate("/pricing")}>`, because the design shows a filled box and the task says button.

In the `chota-*` templates there is a second trap: an atom called `Link` that takes no `href`. An agent asked for an "About" link finds it by name, sees `onClick` in its props and supplies a handler. The first example puts that atom beside a real link.

## Code Examples

### Basic Example: Two atoms with the same name

`Link` in the Stencil template is a link. Its only inputs are an address and a target.

```tsx
// templates/stencil-wc-saga/src/ui/atoms/Link/Link.component.tsx
// ...
export class AppLink {
  @Prop() href!: string;
  @Prop() target?: string;

  render() {
    return (
      <ion-router-link href={this.href} target={this.target}>
        <slot></slot>
      </ion-router-link>
    );
  }
}
```

`Link` in the seven `chota-*` templates is a filter button built from an anchor.

```jsx
// templates/chota-react-redux/src/ui/atoms/Link/Link.component.jsx
// ...
const Link = ({ isActive, children, onClick }) => (
  <a
    href="#"
    className={`button ${isActive ? "primary" : "outline"}`}
    onClick={onClick}
    disabled={isActive}
    role="button"
  >
    {children}
  </a>
);
```

`#` is an address too. It means the top of this page, and the browser goes there. This is what the React filter does in Chromium 159 on a page long enough to scroll:

| You do | What happens |
| --- | --- |
| Click "Active" | The list is filtered, the URL gains `#`, the page jumps to the top |
| Then press Back | The `#` and the scroll go back, the filter does not |
| Ctrl-click "Active" | A new tab opens and shows "All" |
| Focus it and press Space | The page scrolls down |

The Vue version calls `preventDefault()`. That removes the `#` and the jump, and Ctrl-click with them: it now filters this tab and opens nothing. While the filter lives in the store, the repair is a `<button type="button">` with `aria-pressed`. Do not use this atom to go anywhere.

### Practical Example: A filter that is a link

This continues the example in [State](../state/state.html), where the filter moves to `?show=`. It uses React Router 8 and is not template code. `FILTERS` and the imports stay as they are there. The hook now returns a function that gives each filter its address, in place of a setter:

```jsx
// containers/TodoFiltersContainer.jsx
export function useTodoFilter() {
  const [params] = useSearchParams();
  const wanted = params.get("show");
  const selectedId = FILTERS.some(({ id }) => id === wanted) ? wanted : SHOW_ALL;

  const hrefFor = (id) => {
    const next = new URLSearchParams(params);
    if (id === SHOW_ALL) next.delete("show");
    else next.set("show", id);
    return `?${next}`;
  };

  return [selectedId, hrefFor];
}

export default function TodoFiltersContainer() {
  const [selectedId, hrefFor] = useTodoFilter();
  const filtersData = FILTERS.map((filter) => ({
    ...filter,
    href: hrefFor(filter.id),
    selected: filter.id === selectedId,
  }));

  return <TodoFilters filtersData={filtersData} />;
}
```

```jsx
// ui/molecules/FilterGroup/FilterGroup.component.jsx
const FilterGroup = ({ filterItems }) => (
  <div className="grouped" role="group" aria-label="Filter todos">
    {filterItems.map(({ id, label, href, selected }) => (
      <Link key={id} href={href} current={selected ? "true" : undefined}>
        {label}
      </Link>
    ))}
  </div>
);
```

```jsx
// ui/atoms/Link/Link.component.jsx
import { Link as RouterLink } from "react-router";

export default function Link({ href, current, children }) {
  return (
    <RouterLink
      to={href}
      aria-current={current}
      className={`button ${current ? "primary" : "outline"}`}
    >
      {children}
    </RouterLink>
  );
}
```

The callback is gone from the container and the molecule. Remove it from `TodoFilters` too: the template organism reads `events.onTodoFilterUpdate`, so it throws when no `events` arrive. Reload, Back and Ctrl-click now all give the filtered list, and nobody wrote code for them. Three details matter:

- **Other params survive.** `hrefFor` starts from a copy of the current ones, so `?q=milk` stays in the address.
- **The default has no param.** "All" links to the bare path, so one view does not get two addresses.
- **One prop marks the current filter.** `current` sets both the colour and `aria-current`, so the two cannot disagree.

`RouterLink` leaves `https:` and `mailto:` addresses to the browser. For a file, or a path that another application serves on the same host, add `reloadDocument`.

### Advanced Example: Moving focus after navigation

One component in the layout does what the page load used to do.

```jsx
// Main.jsx, rendered once around the routes
import { useEffect, useRef } from "react";
import { useLocation } from "react-router";

export default function Main({ children }) {
  const { pathname } = useLocation();
  const shown = useRef(pathname);
  const main = useRef(null);

  useEffect(() => {
    if (shown.current === pathname) return;
    shown.current = pathname;
    main.current.focus();
  }, [pathname]);

  return <main ref={main} tabIndex={-1}>{children}</main>;
}
```

It watches `pathname` and ignores the query. After choosing a filter you probably want the next one, so focus stays on the link you pressed. The comparison with `shown` stops it from taking focus on the first load.

## Context Engineering

A link joins two files that an agent rarely sees together: the component that draws it and the place that defines its destination. Show both, and say which controls go somewhere.

### What the agent needs to see

| Context | Why it earns its place |
| --- | --- |
| The route table (`src/app/app.routes.ts` in Angular) | The addresses that exist. Without it, paths are guesses |
| `src/ui/atoms/Link/` | Shows that the name and the behaviour differ |
| `src/containers/TodoFiltersContainer.jsx` | Where an `href` would be worked out |
| [`server-links`](/skills/server-links/SKILL.md) skill | The new-tab question and the focus rule |
| One line per control: "goes to X" or "does Y" | A mock-up draws both as the same box |

**Leave out** the word "button" for anything that navigates. Write "a link to `/pricing`, styled as a primary button". Leave out the filter's action and reducer as well once the URL owns the value. If they are in view, the agent will dispatch from the link and you have two copies of one choice.

### A rule worth writing down

```markdown
## Links
- Would a new tab make sense? Then it is a link with an href. If not, a button.
- In src/ui: no href="#", no navigate(), no location.href.
- Only atoms/Link imports the router's link. Everything else passes it an href.
- The container builds the href and keeps the search params it does not own.
- navigate() is for containers, after a request has succeeded.
- A link never changes data. Log out and delete are a form or a button.
- A new pathname moves focus to main. A new query leaves focus alone.
- One link per set has aria-current: "page" for a page, "true" for a filter.
```

### How to check the result

- **Missing addresses.** Run this inside a template:

  ```bash
  grep -rnE 'href="#"|navigate\(|location\.(href|assign)' src/ui \
    --include='*.component.*'
  ```

  It prints one line in each `chota-*` template, the `Link` atom above, and nothing in `stencil-wc-saga`. A second line is a link that lost its address.
- **Role and address.** Ask for this test instead of one that clicks: `expect(screen.getByRole("link", { name: "Active" })).toHaveAttribute("href", "/?show=SHOW_ACTIVE")`. Today's atom fails it twice, on the role and on the address.
- **New tab.** Ctrl-click (Cmd on a Mac) each new link. The tab must show what the link promised.
- **Focus.** Follow a link, then type `document.activeElement` in the console. Expect `main`. `body`, or the link you pressed, means that nothing moved it.

## Common Mistakes

### 1. A card that listens for clicks
**Mistake:** Making a whole row or card clickable with a handler that navigates.

```jsx
// ❌ BAD: no focus, no new tab, no address
<li className="card" onClick={() => navigate(`/orders/${order.id}`)}>
  <h3>{order.title}</h3>
  <button type="button" onClick={onCancel}>Cancel</button>
</li>
```

```jsx
// ✅ GOOD: the title is the link, and CSS makes the card its target
<li className="card">
  <h3><Link href={`/orders/${order.id}`}>{order.title}</Link></h3>
  <button type="button" onClick={onCancel}>Cancel</button>
</li>
```

```css
.card { position: relative; }
.card h3 a::after { content: ""; position: absolute; inset: 0; }
.card button { position: relative; }
```

**Why it matters:** In the first version the keyboard cannot reach the card, and Google generally follows only `a` elements with an `href`. There is a mouse bug as well: a click on Cancel bubbles up and opens the order.

### 2. A link that changes something
**Mistake:** Using a link for log out, unsubscribe or "mark as read", because the design puts it in the menu.

```jsx
// ❌ BAD: this address can be fetched before anybody clicks it
<Link href="/logout">Log out</Link>
```

```jsx
// ✅ GOOD: only a submit can do it
<form method="post" action="/logout">
  <button type="submit">Log out</button>
</form>
```

**Why it matters:** The Next.js documentation warns about exactly this: with a route handler behind the link, the logout can run before the click. Prefetching is off in development, so you meet the bug in production.

### 3. A new tab by reflex
**Mistake:** Adding `target="_blank" rel="noopener noreferrer"` to every external link, because that line is in so much existing code.

```jsx
// ❌ BAD: decides for the reader and hides you from the partner's analytics
<a href={partner.url} target="_blank" rel="noopener noreferrer">{partner.name}</a>
```

```jsx
// ✅ GOOD: a plain link, and a new tab only where leaving would lose work
<a href={partner.url}>{partner.name}</a>
<a href="/help/tax-codes" target="_blank">Tax codes (opens in a new tab)</a>
```

**Why it matters:** `noopener` is there to stop the new page from controlling yours. The HTML standard now makes that the default for `target="_blank"`, so the attribute no longer buys safety. `noreferrer` also removes the `Referer` header, which is a privacy choice to make on purpose. Anyone can open a plain link in a new tab, but nobody can undo a forced one.

### 4. Letting the router mark a filter as current
**Mistake:** Using `NavLink` for links that differ only in their query.

```jsx
// ❌ BAD: both links get aria-current="page", whichever filter is on
<NavLink to="?show=SHOW_ACTIVE">Active</NavLink>
<NavLink to="?show=SHOW_COMPLETED">Completed</NavLink>
```

```jsx
// ✅ GOOD: the container knows which filter is on and says so
<Link href={hrefFor(SHOW_ACTIVE)} current={selectedId === SHOW_ACTIVE ? "true" : undefined}>
  Active
</Link>
```

**Why it matters:** React Router and Vue Router compare the path and its params, never the query. Every filter on the page is therefore "current", for the styles and for a screen reader. Use `NavLink` for the main menu, where each link has its own path.

## Quick Quiz

{% include quiz.html id="links-1"
   question="A toolbar has four controls. Which one should be a link?"
   options="A|Mark all as done;;B|Sort by date, kept in <code>?sort=date</code>;;C|Open the dialog that asks before deleting;;D|Collapse the sidebar"
   correct="B"
   explanation="Only the sorted list has an address, so only that one makes sense in a new tab. The other three change something on the page you are on." %}

{% include quiz.html id="links-2"
   question="You ask an agent for an &quot;About&quot; link in <code>chota-react-redux</code>. What does it most need to hear?"
   options="A|That the text should be styled like the other links in the header;;B|That <code>useNavigate</code> belongs in a container and not in the interface folder;;C|That the existing <code>Link</code> is a filter button and takes no <code>href</code>"
   correct="C"
   explanation="The agent will find that atom by its name and give it an onClick. The rule about useNavigate is true, but it moves the handler to another file and still leaves the link without an address." %}

{% include quiz.html id="links-3"
   question="After a release, some users are signed out moments after the page opens. The new menu contains <code>&lt;Link href=&quot;/logout&quot;&gt;</code>. What is the likely cause?"
   options="A|The session cookie lost its <code>SameSite</code> attribute;;B|The link needs <code>rel=&quot;nofollow&quot;</code>;;C|A click on the menu bubbles up to the link and activates it;;D|The address was prefetched"
   correct="D"
   explanation="A framework may request any link it can see, because a GET must not change anything. Logging out changes something, so it belongs in a form with a submit button." %}

{% include quiz.html id="links-4"
   question="Filters are links that change only <code>?show=</code>. Where should focus be after one is pressed?"
   options="A|Still on that link;;B|On <code>main</code>, as after every other navigation;;C|On the first todo in the filtered list;;D|On the page heading"
   correct="A"
   explanation="The user is still at the same control and may try the next filter. Moving focus makes sense when the pathname changes and a new page replaces the old one." %}

{% include quiz.html id="links-5"
   question="Which test fails when an agent replaces a link with a button that calls <code>navigate()</code>?"
   options="A|Click &quot;About&quot; and expect the About heading to appear;;B|Expect a control with the text &quot;About&quot; to be in the document;;C|Expect the role <code>link</code>, named &quot;About&quot;, to have <code>href</code> <code>/about</code>;;D|Click &quot;About&quot; and expect <code>location.pathname</code> to be <code>/about</code>"
   correct="C"
   explanation="The click works in both versions, so tests that click cannot tell them apart. The role and the address are what the button lost." %}

## References

- [Links](https://html.spec.whatwg.org/multipage/links.html), HTML Standard: following a hyperlink, and when `noopener` applies
- [Safe methods](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.1), RFC 9110: why a GET may be fetched ahead of time
- [Link best practices](https://developers.google.com/search/docs/crawling-indexing/links-crawlable), Google Search Central, updated December 2025: which markup a crawler can follow, and how to word the text
- [Link Component](https://nextjs.org/docs/app/api-reference/components/link), Next.js documentation, updated December 2026: prefetch values, and links to route handlers
- [Accessibility](https://reactrouter.com/how-to/accessibility), React Router documentation: what the router leaves to you
- [Navigation API](https://web.dev/blog/baseline-navigation-api), web.dev, February 2026: the browser's own way to intercept links, which resets focus for you
- [Router](router.html): the table that decides what an address shows
- [SEO](seo.html): what a crawler does with the pages it finds
