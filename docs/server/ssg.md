---
title: Static Site Generation
layout: doc
slug: ssg
reviewed: 2026-12-24
---

# Static Site Generation

> - Rendered once, at build time, and then the same file for every visitor
> - Every value on the page needs a maximum age that somebody chose
> - It fails quietly: a page that is out of date looks exactly like a fresh one

## Key Insight

Static site generation (SSG) renders a page once, when the site is built, and gives the same HTML file to everyone who asks for it. The server does no work per visit, so the page is fast and cheap to serve. The price is time: from the end of the build, the file only gets older.

That makes it a decision about data. For each value on the page, ask whether it is the same for every visitor and how old it may be. The code often answers the first question. The second answer is a business decision, and an agent cannot find it until you write it down.

## Detailed Description

A static build does three things for each route: it lists the paths that exist, fetches the data for each path, and writes the rendered result to a file. A web server or a CDN hands that file out. [SSR](ssr.html) runs the same render, but for each request.

### Static hosting is not static generation

One Elegant template is statically generated: in `shadcn-next-zustand`, `next build` writes `/` to HTML, with skeletons where the todos will be. The others build to plain files too, but those hold no page. The body of the built `chota-react-redux` page is an empty `<div id="root">`, and the browser does the rendering.

This site shows both kinds on one host. The page you are reading was written by Jekyll during the build, so its text is in the file. The [template demo](https://elegantfrontend.training/demos/chota-react-redux/) next to it is an empty shell until its script has run. The test is what the file contains, not where it is hosted.

### Where it sits in the code

Rendering mode is a property of a [page](page.html). Templates, organisms and atoms take props and do not notice when they are drawn. Two layers do:

- **The page** lists its paths and asks for its data.
- **The data function** knows the source, so it is the right place to state how old a result may be.

A page can only be built if everything it imports runs without a browser. In `chota-react-redux` that fails at once: `src/state/index.js` reads `window` while the module loads, so loading the [store](../state/store.html) during a server build throws a `ReferenceError`.

### Decide per value, not per page

| On a product page | Same for everyone? | May be this old | Render it |
| --- | --- | --- | --- |
| Name, description | Yes | A day | In the file |
| Price | Yes | Until it changes | In the file, refreshed on change |
| Stock | Yes | Seconds | On each visit |
| "In your basket" | No | Not at all | On each visit |

One value in the last two rows does not make the page dynamic. The file can hold the first two rows and leave a gap for the others.

### Three ways to refresh a file

- **Build again.** It works on any host. This site does it after every push to `master`, and the old page can live a little longer in caches: GitHub Pages sends `cache-control: max-age=600`, which is ten minutes.
- **After a time.** Known as Incremental Static Regeneration (ISR): `revalidate` in Next.js, the `isr` and `swr` route rules in Nuxt. The first visitor after the window still gets the old page, and that visit starts the refresh. "Revalidate after 60 seconds" is therefore not "at most 60 seconds old". A page nobody opened for a week can be a week old. `cacheLife` adds a second limit, `expire`: after that long with no visits, the next visitor waits for a new page.
- **When something changes.** The content system calls an endpoint, and the endpoint marks the page as out of date.

The last two need something that runs after the build. A folder of files on a static host cannot refresh itself.

### How many pages to build

Build every path when the list is short. When it is long, build the ones people visit and let the first visit create the rest. Then decide what an unknown path does: it should end in a 404, not in an empty page that gets stored.

### What an agent gets wrong here

Next.js has had three sets of names for this job, and all three still work somewhere:

| Job | `pages/` | `app/`, Cache Components off | `app/`, Cache Components on |
| --- | --- | --- | --- |
| List paths | `getStaticPaths` | `generateStaticParams` | `generateStaticParams`, never empty |
| Set the age | `revalidate` in `getStaticProps` | `export const revalidate` | `"use cache"` with `cacheLife` |
| Unlisted path | `fallback` | `dynamicParams` | Rendered on the first visit |

Mixing the columns is the typical mistake. `getStaticProps` is a build error in `app/`, and so is `export const revalidate` once Cache Components is on. A project from the current `create-next-app` has the flag on, an older one has it off, and only `next.config` says which. An agent that has not seen that file has to guess.

A fourth case is easy to miss: with `output: "export"` Next.js writes plain files, and neither ISR nor Cache Components is supported.

## Code Examples

### Basic Example: one article page, four frameworks

Each version answers the same question: which paths exist? In three of them the page then hands one article to a [template](../ui/template.html). The Angular file only holds the list, and its component fetches as usual.

{::nomarkdown}<div class="code-tabs">{:/}

Next.js
```jsx
// app/blog/[slug]/page.jsx
import { notFound } from "next/navigation";
import { getPost, getPosts } from "@/lib/posts";
import ArticleTemplate from "@/ui/templates/Article/Article.component";

export async function generateStaticParams() {
  const posts = await getPosts();
  return posts.map(({ slug }) => ({ slug }));
}

export default async function ArticlePage({ params }) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();
  return <ArticleTemplate title={post.title} body={post.body} />;
}
```

Nuxt
```vue
<!-- app/pages/blog/[slug].vue -->
<script setup>
const { slug } = useRoute().params;
const { data: post, error } = await useFetch(`/api/posts/${slug}`);
if (error.value) throw createError(error.value);
</script>

<template>
  <ArticleTemplate :title="post.title" :body="post.body" />
</template>
```

```ts
// nuxt.config.ts: the list of paths is every /blog link the crawler finds
export default defineNuxtConfig({
  routeRules: { "/blog/**": { prerender: true } },
});
```

Angular
```ts
// app.routes.server.ts
import { inject } from "@angular/core";
import { PrerenderFallback, RenderMode, ServerRoute } from "@angular/ssr";
import { PostService } from "./posts/post.service";

export const serverRoutes: ServerRoute[] = [
  {
    path: "blog/:slug",
    renderMode: RenderMode.Prerender,
    fallback: PrerenderFallback.None,
    async getPrerenderParams() {
      const slugs = await inject(PostService).getSlugs();
      return slugs.map((slug) => ({ slug }));
    },
  },
  { path: "**", renderMode: RenderMode.Client },
];
```

Astro
```js
---
// pages/blog/[slug].astro
import ArticleTemplate from "../../ui/templates/Article.astro";
import { getPosts } from "../../lib/posts";

export async function getStaticPaths() {
  const posts = await getPosts();
  return posts.map((post) => ({ params: { slug: post.slug }, props: { post } }));
}

const { post } = Astro.props;
---
<ArticleTemplate title={post.title} body={post.body} />
```

{::nomarkdown}</div>{:/}

Two details to know. Nuxt follows links, so an article that no page links to is not built. And in Next.js with Cache Components on, `getPost` needs `"use cache"` as in the next example, or the build stops.

### Practical Example: one page, two ages

This is the product table from above in Next.js 16 with Cache Components on. The maximum age sits in the data function, next to the request it limits.

```js
// lib/products.js
import { cacheLife, cacheTag } from "next/cache";

export async function getProduct(id) {
  "use cache";
  cacheLife("days"); // refresh after a day; after a week without visits, wait for a new one
  cacheTag(`product-${id}`);
  const res = await fetch(`${process.env.SHOP_API}/products/${id}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Shop API answered ${res.status} for product ${id}`);
  return res.json();
}

export async function getStock(id) {
  // no "use cache", so this can never end up in the file
  const res = await fetch(`${process.env.SHOP_API}/stock/${id}`);
  if (!res.ok) throw new Error(`Shop API answered ${res.status} for stock ${id}`);
  return res.json();
}
```

```jsx
// app/products/[id]/page.jsx, with a loading.jsx beside it for unlisted ids
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getPopularIds, getProduct, getStock } from "@/lib/products";
import ProductTemplate from "@/ui/templates/Product/Product.component";

export async function generateStaticParams() {
  const ids = await getPopularIds();
  return ids.map((id) => ({ id }));
}

async function Stock({ id }) {
  const { available } = await getStock(id);
  return <p>{available > 0 ? "In stock" : "Sold out"}</p>;
}

export default async function ProductPage({ params }) {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) notFound();
  return (
    <ProductTemplate product={product}>
      <Suspense fallback={<p>Checking stock</p>}>
        <Stock id={id} />
      </Suspense>
    </ProductTemplate>
  );
}
```

The file holds the product and the words "Checking stock". The real answer arrives with each visit.

### Advanced Example: the shop says when

```js
// app/api/product-changed/route.js, called by the shop after a save
import { revalidateTag } from "next/cache";

export async function POST(request) {
  const token = request.headers.get("authorization");
  if (token !== `Bearer ${process.env.REVALIDATE_SECRET}`) {
    return new Response(null, { status: 401 });
  }
  const { id } = await request.json();
  revalidateTag(`product-${id}`, { expire: 0 });
  return Response.json({ refreshed: id });
}
```

The second argument is the decision. With `{ expire: 0 }` the next visitor waits for the new version, which is right for a price. With `"max"` that visitor still gets the old page while the new one is made, which is fine for text.

## Context Engineering

Two facts decide most of this work, and neither is in the component: what runs after the build, and how old each value may be. Without them an agent picks a number for `revalidate`, and any number looks reasonable in review.

### What the agent needs to see

| Context | Why it earns its place |
| --- | --- |
| The deploy file, here `.github/workflows/ci.yml` | It uploads a folder to GitHub Pages, so nothing can revalidate |
| `package.json` and `next.config` | The major version, `output` and `cacheComponents` pick the column in the table above |
| One finished static route with its data function | Settles paths, age and error handling in one go |
| Your table of values and maximum ages, say `docs/freshness.md` | The only part that is written nowhere else |
| [`server-ssg`](/skills/server-ssg/SKILL.md) skill | These rules in short, with the checks |

**Leave out** the content itself. One record and its type show the shape, and an export of the whole catalogue shows nothing more. Leave out older routes from `pages/` as well when the new one goes in `app/`. They are the nearest example of a static page, and they use the wrong column.

### A rule worth writing down

```markdown
## Static pages
- Host: GitHub Pages. Files only: no revalidate, no server functions. (Change this line to fit.)
- Public pages are static. Anything that differs per visitor is loaded after the page.
- Every data function used in a build states its maximum age, taken from docs/freshness.md.
- No cookies() or headers() in a layout. No searchParams (the ?query) in a static page.
- A failed request throws. Only a 404 from the source may return null.
- No "today", "3 days ago" or "open now" in built HTML. Print the date.
- After a build, paste the route table. No static route may have changed its symbol.
```

### How to check the result

- **Read the file, not the browser.** Search the built HTML for words a visitor should see:

  ```bash
  npm run build && grep -c "Completed" dist/index.html
  ```

  In `stencil-wc-saga` this prints `0`. The filter label is on the screen but not in the file, so this page is not static. A generated page prints 1 or more.

- **Route table.** `next build` prints `○` or `●` for routes in files and `ƒ` for routes rendered per request. With Cache Components, `◐` is a file with gaps, and two columns show `Revalidate` and `Expire`. Compare them with your own table.
- **Age.** `next dev` renders on demand, so it cannot show you a stale page. Use `next build && next start`, change a record, wait out the window (shorten it to a minute for the test) and load the page twice. The `x-nextjs-cache` header should say `STALE`, then `HIT`.
- **Outage.** Build from a clean checkout with the API address pointing nowhere. The build has to fail.

## Common Mistakes

### 1. One personal value in the shared layout
**Mistake:** Reading the session in the root layout, because the task was to show a name in the header.

```jsx
// ❌ BAD: app/layout.jsx now depends on who is asking
export default async function RootLayout({ children }) {
  const session = (await cookies()).get("session");
  const user = session ? await getUser(session.value) : null;
  return (
    <html lang="en">
      <body>
        <SiteHeader user={user} />
        {children}
      </body>
    </html>
  );
}
```

```jsx
// ✅ GOOD: the layout is the same for everyone, the menu asks later
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <SiteHeader>
          <UserMenu /> {/* client component, calls /api/me after it mounts */}
        </SiteHeader>
        {children}
      </body>
    </html>
  );
}
```

**Why it matters:** Without Cache Components, every route under that layout is now rendered per request. The build passes and the pages look the same, so only the route table shows it. With Cache Components the build stops and asks for a `<Suspense>`. Put it around the menu, never around `children`.

### 2. Guarding a static page in the browser
**Mistake:** Building the full text into the page and hiding it from people who have not paid.

```jsx
// ❌ BAD: the paywall is drawn, and html is still in the file
"use client";
export default function LessonBody({ html }) {
  const { user } = useUser();
  if (!user?.isMember) return <Paywall />;
  return <Article html={html} />;
}
```

```jsx
// ✅ GOOD: Cache Components on, teaser in the file, the server decides about the rest
export default async function LessonPage({ params }) {
  const { slug } = await params;
  const { title, teaser } = await getTeaser(slug);
  return (
    <LessonTemplate title={title} teaser={teaser}>
      <Suspense fallback={<LessonSkeleton />}>
        <MemberLesson slug={slug} /> {/* checks the session, then loads the body */}
      </Suspense>
    </LessonTemplate>
  );
}
```

**Why it matters:** Props of a client component are written into the page so that the browser can start from them. Anyone can read them with View Source. Nuxt does the same with the whole response of `useFetch`. Search the built files for one sentence from the private part.

### 3. Turning an outage into content
**Mistake:** Catching the error so that the build stays green.

```js
// ❌ BAD: "the CMS is down" is published as "there is no post"
export async function getPost(slug) {
  try {
    const res = await fetch(`${process.env.CMS_URL}/posts/${slug}`);
    return await res.json();
  } catch {
    return null;
  }
}
```

```js
// ✅ GOOD: missing and broken are different answers
export async function getPost(slug) {
  const res = await fetch(`${process.env.CMS_URL}/posts/${slug}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`CMS answered ${res.status} for ${slug}`);
  return res.json();
}
```

**Why it matters:** When a build fails, yesterday's site stays online. When it passes with nothing in it, the empty page replaces yesterday's. ISR follows the same logic: if the refresh throws, Next.js keeps serving the last good page. Nuxt fails the build when a page throws, but `useFetch` does not throw. It puts the error in a ref, so check that ref as in the first example.

### 4. Words that were true on build day
**Mistake:** Rendering a sentence that depends on the clock.

```jsx
// ❌ BAD: correct today, wrong tomorrow
<p>Published {daysSince(post.publishedAt)} days ago</p>
{isOpen(shop.hours, new Date()) && <Badge>Open now</Badge>}
```

```jsx
// ✅ GOOD: the file states facts, the browser compares them with the clock
<time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
<OpenNow hours={shop.hours} /> {/* client component, decides after it mounts */}
```

**Why it matters:** You review the page minutes after the build, when both versions are right. The same goes for a countdown, a sale that ends on Friday and the year in the footer.

## Quick Quiz

{% include quiz.html id="ssg-1"
   question="A page has <code>export const revalidate = 3600</code>. Nobody has opened it for a week. What does the next visitor get?"
   options="A|A fresh page, after a short wait;;B|The week-old page, and a refresh starts behind it;;C|A page that is at most one hour old;;D|A 404 until the page has been rebuilt"
   correct="B"
   explanation="The window does not start a timer that rebuilds the page. It only decides which visit triggers the refresh, and that visit is still answered with the old file." %}

{% include quiz.html id="ssg-2"
   question="The CMS is down while the nightly build runs. Which outcome do you want?"
   options="A|The build passes, and each article shows a friendly message until the next night;;B|The build passes with the articles left out;;C|The build fails"
   correct="C"
   explanation="A failed build leaves the last good site online. The other two replace working pages with worse ones, and nobody is told." %}

{% include quiz.html id="ssg-3"
   question="An agent set a 60-second refresh on a blog that is deployed to GitHub Pages. The old text never goes away. Which file was missing from its context?"
   options="A|The deploy workflow;;B|The article template;;C|The type of a blog post;;D|The function that fetches the posts"
   correct="A"
   explanation="The workflow shows that a folder is uploaded and that no server runs afterwards. With that in view, the only refresh available is another build." %}

{% include quiz.html id="ssg-4"
   question="The task was to show the user's name in the header. In the new route table every <code>○</code> has become <code>ƒ</code>. Where do you look first?"
   options="A|At the list returned by <code>generateStaticParams</code>;;B|At the size of the JavaScript bundle and its new dependencies;;C|At the CDN settings;;D|At what the root layout reads"
   correct="D"
   explanation="All routes changed together, so the cause is something they share. A read of cookies in the root layout makes every page below it depend on the visitor." %}

{% include quiz.html id="ssg-5"
   question="A product description changes once a month and the stock level every minute. What do you ask for?"
   options="A|A page rendered on every request, because one value changes often;;B|A static page that loads the stock on each visit;;C|A static page that revalidates every second"
   correct="B"
   explanation="Each value gets its own age. Rendering everything per request pays for the description again and again, and a one-second window still shows the first visitor after a quiet night yesterday's stock." %}

## References

- [How to implement Incremental Static Regeneration](https://nextjs.org/docs/app/guides/incremental-static-regeneration), Next.js, updated October 2026: what the visitor after the window gets, and what happens when a refresh fails
- [Building your application](https://nextjs.org/docs/app/guides/building), Next.js, updated October 2026: how to read the route table
- [Rendering on the Web](https://web.dev/articles/rendering-on-the-web), web.dev, updated January 2026: static, server and client rendering compared
- [Prerendering](https://nuxt.com/docs/4.x/getting-started/prerendering), Nuxt documentation
- [Server and hybrid rendering](https://angular.dev/guide/ssr), Angular documentation: `getPrerenderParams` and fallbacks
- [Routing reference: getStaticPaths()](https://docs.astro.build/en/reference/routing-reference/#getstaticpaths), Astro documentation
- [Server Side Rendering](ssr.html): when the answer depends on who is asking
- [Protocol](protocol.html): the cache headers that travel with the file
