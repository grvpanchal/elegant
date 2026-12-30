---
title: Search Engine Optimization
layout: doc
slug: seo
reviewed: 2026-12-24
---

# Search Engine Optimization

> - What each URL answers before any of your JavaScript has run
> - Status code, title, canonical and text: one set per route, owned by its page
> - Checked with `curl`, because the browser always shows you the finished page

## Key Insight

Search engine optimisation, for a frontend, is making sure every URL answers a crawler with the right status code, HTML and metadata before any script runs. A crawler requests one URL at a time. Google runs your JavaScript later, and many other readers never do.

So the work comes down to one question per route: what does the server send when nothing else has happened yet? You cannot see that answer in your app, because by the time you look, the app has run. An agent that checks its work in a browser misses it for the same reason.

## Detailed Description

### Who reads a URL without running it

The React templates built with Vite send a title, a description and an empty `<div id="root">`. A person sees a todo list a moment later. What a crawler sees depends on the crawler.

- **Google** renders. It queues every page that answers 200 and runs it in Chromium, after a few seconds or longer. A page that answers with an error code may never be rendered.
- **Link previews** do not. Bots such as `facebookexternalhit` take the title and picture from the Open Graph tags in the HTML (`og:title`, `og:image`) and stop.
- **AI crawlers** mostly did not, the last time somebody measured. [Vercel and MERJ](https://vercel.com/blog/the-rise-of-the-ai-crawler) found in December 2024 that the crawlers of OpenAI, Anthropic and Perplexity downloaded JavaScript files and did not run them. That may change. HTML in the response works either way.

If a page has to be found or shared, build its HTML on the server with [SSR](ssr.html) or at build time with [SSG](ssg.html). If every route sits behind a login, there is nothing to find, and most of this doc is work you can skip.

### Which part of the code owns what

- **The server owns the status code.** A component that runs in the browser comes too late to turn a 200 into a 404.
- **The [page](page.html) owns the title, description, canonical and structured data.** It is the only component that stands for one URL. An atom or a container cannot know which page it is on.
- **The [index file](index-file.html) keeps what is true of every URL:** charset, viewport, icons.
- **Everything below the page owns meaning.** One `<h1>`, headings in order, `alt` text, and real [links](links.html). Google finds pages through `<a href>`, not through click handlers.

### Decide the answer for each kind of route

| Route | Status | In the response |
| --- | --- | --- |
| Public page | 200 | Its text, title, description, canonical |
| Same page, other URL (`?sort=price`) | 200 | A canonical naming the main URL |
| Page that moved | 301 or 308 | A redirect to the new URL |
| Item that does not exist | 404 | An error page with a way back |
| Behind a login | 401, or a redirect to sign in | None of the private content |

A **canonical** is a `<link rel="canonical">` that names the preferred URL when several show the same content. A page normally names itself. Google treats it as a strong signal, not an order. If the other URL does not need to exist, send a permanent redirect instead. Translated pages are not duplicates: they use `hreflang` links that point both ways, which [Localization](localization.html) covers.

Google sets no length limit for titles and descriptions. It cuts long ones to fit the screen, so put the specific words first.

### Structured data repeats the page

JSON-LD is a script tag that describes the page in [schema.org](https://schema.org/) terms: this is a product, this is its price. It can make a result eligible for extras such as prices or stars. It has to describe what a visitor can see, so build it from the same object the page renders.

Check that the extra still exists before you ask for it. Google stopped showing FAQ results in May 2026, and older checklists still recommend the markup.

### Sitemap and robots.txt

A sitemap lists the canonical URLs that answer 200. Google ignores `<priority>` and `<changefreq>`, and uses `<lastmod>` only when it proves accurate. A generated `lastModified: new Date()` stamps every page with the build time, which makes the field useless.

`robots.txt` controls fetching, and that includes your API. Disallow `/api` on a client-rendered site and Google runs your app without its data. It does not hide pages either: see Common Mistake 4.

### AI answers and llms.txt

[Google's guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) says its AI features draw on the same index and ranking as Search, and need no extra files or markup. It also says that Search ignores `llms.txt`. That file is a [2024 proposal](https://llmstxt.org/) for pointing agents at a site's documentation. It can be useful for developer docs, but it is not a ranking tool.

What you do control is access. [OpenAI](https://developers.openai.com/api/docs/bots) and [Anthropic](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler) each name one crawler for search and another for training. `OAI-SearchBot` decides whether you can appear in ChatGPT's search answers. `GPTBot` decides whether your text may be used to train OpenAI's models. Those are business decisions, so do not let them arrive inside a generated `robots.txt`.

### Speed counts, but it comes second

Google recommends good Core Web Vitals, measured on real visits: Largest Contentful Paint (LCP) within 2.5 seconds, Interaction to Next Paint (INP) under 200 ms, Cumulative Layout Shift (CLS) under 0.1. The largest element is often a picture, so start with [Images](images.html). A fast page with an empty response is still empty.

### What an agent gets wrong here

Ask for "SEO tags" in one of the Vite templates and the agent looks for a `<title>`. There is one, in `index.html`. So the description, Open Graph tags and canonical all land there, and every route you add later claims to be the home page.

Tell it "per page" and it renders the tags from React. The Elements panel now shows them, so the task looks finished, while the response still holds an empty `<div>`. The missing fact in both cases is who the reader is. Nothing in the repository says that some readers stop at the response.

## Code Examples

### Basic Example: everything a crawler gets from a template

This is the whole page for a bot that does not run scripts.

```html
<!-- templates/chota-react-redux/index.html -->
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" href="/favicon.ico" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="theme-color" content="#000000" />
    <meta name="description" content="Elegant React + Redux todo app" />
    <link rel="apple-touch-icon" href="/logo192.png" />
    <link rel="manifest" href="/manifest.json" />
    <title>Todo App</title>
  </head>
  <body>
    <noscript>You need to enable JavaScript to run this app.</noscript>
    <div id="root"></div>
    <script type="module" src="/src/index.jsx"></script>
  </body>
</html>
```

For an app with one URL and nothing to index, that is enough. It stops being enough at the second public route, because this file cannot tell the two apart.

### Practical Example: one route that answers fully

A product page in Next.js 16. The metadata, the visible text and the JSON-LD all come from one `product`. The root layout sets `metadataBase`, so the canonical comes out as an absolute URL.

{% raw %}
```tsx
// app/products/[id]/page.tsx
import type { Metadata } from 'next';
import { cache } from 'react';
import { notFound } from 'next/navigation';
import { findProduct } from '@/services/products';

const getProduct = cache(findProduct); // one lookup, shared by both functions
type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProduct((await params).id);
  if (!product) notFound();

  return {
    title: product.name,
    description: product.summary,
    alternates: { canonical: `/products/${product.id}` },
    openGraph: { title: product.name, images: [product.image] },
  };
}

export default async function ProductPage({ params }: Props) {
  const product = await getProduct((await params).id);
  if (!product) notFound();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    image: product.image,
    offers: { '@type': 'Offer', price: product.price, priceCurrency: product.currency },
  };

  return (
    <article>
      <h1>{product.name}</h1>
      <img src={product.image} alt={product.imageAlt} width={800} height={600} />
      <p>{product.summary}</p>
      <p>{product.price} {product.currency}</p>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
    </article>
  );
}
```
{% endraw %}

The `notFound()` call returns a real 404 only if it runs before the response starts. Add a `loading.tsx`, or put the check inside `<Suspense>`, and Next.js has already sent a 200. It then adds a `noindex` tag, which keeps the page out of search, but the status stays wrong.

### Advanced Example: read your routes as a crawler does

A script with no dependencies. It asks for each route once, runs nothing, and compares the answer with your list.

```js
// crawl-check.mjs, run with: node crawl-check.mjs https://example.com
const origin = process.argv[2];
const routes = [
  { path: '/products/42', status: 200 },
  { path: '/products/43', status: 200 },
  { path: '/products/no-such-product', status: 404 },
];
const seen = new Map();

for (const { path, status } of routes) {
  const res = await fetch(origin + path, {
    redirect: 'manual',
    headers: { 'user-agent': 'facebookexternalhit/1.1' },
  });
  const html = await res.text();
  const problems = [];

  if (res.status !== status) problems.push(`answered ${res.status}, want ${status}`);
  if (status === 200) {
    const title = html.match(/<title>([^<]*)/)?.[1];
    const canonical = html.match(/<link rel="canonical" href="([^"]*)/)?.[1];
    if (!title || seen.has(title)) problems.push(`title "${title}" is missing or repeated`);
    if (canonical !== origin + path) problems.push(`canonical is ${canonical}`);
    if (!/<h1[\s>]/.test(html)) problems.push('no <h1> before JavaScript runs');
    seen.set(title, path);
  }

  console.log(problems.length ? 'FAIL' : 'ok  ', path, problems.join('; '));
  if (problems.length) process.exitCode = 1;
}
```

Pointed at this site, with four of its routes, it passes [Atom](../ui/atom.html) and [Molecule](../ui/molecule.html). A made-up path passes too, because it answers 404. The deployed React demo fails twice: no canonical, and no `<h1>`. The user agent matters: Next.js can send metadata late to browsers, but waits for it when a known HTML-only bot asks.

## Context Engineering

The reader you are serving is not in the repository, and neither is the server's answer. Both have to be put in front of the agent, or it will work from the only view it has: the rendered app.

### What the agent needs to see

| Context | Why it earns its place |
| --- | --- |
| A list of public routes, each with its status | The specification, and also the input for `crawl-check.mjs` |
| `index.html` or the root layout | Shows which tags every URL already shares |
| `src/pages/` and the route table | Where a URL gets its own tags, and what the catch-all route does |
| The output of `curl` for one route | The crawler's view, which no source file contains |
| [`server-seo`](/skills/server-seo/SKILL.md) skill | The rules for canonicals, JSON-LD and `robots.txt` in one place |

**Leave out** general SEO checklists. Older ones ask for FAQ markup and `<changefreq>`, and an agent will implement every line. Say which facts do not exist, too. If your products have no reviews, write that down, or the sample rating from the schema.org documentation may end up in your page.

### A rule worth writing down

```markdown
## Public routes
- Title, description, canonical and <h1> are in the HTML response, before JavaScript.
- Only a page sets title, description and canonical. Never index.html or a shared layout.
- An unknown id answers 404, decided before the response starts to stream.
- JSON-LD uses the object the page renders. No rating, review or price that is not visible.
- Escape < as \u003c inside a JSON-LD script tag.
- The sitemap lists canonical URLs that answer 200. lastmod is the content's own date.
- A change to robots.txt gets its own pull request.
- New route: add it to crawl-check.mjs and run the script.
```

### How to check the result

- **Who sets the tags.** In `chota-react-redux` this prints one line, the `Todo App` title in `index.html`. That is one title for any number of routes:

  ```bash
  grep -rnE '<title|rel="canonical"|property="og:' index.html src
  ```

- **The response.** This prints `0` for the deployed React demo, although the app draws a heading a moment later. The same command on `/ui/atom.html` prints `1`:

  ```bash
  curl -s https://elegantfrontend.training/demos/chota-react-redux/ | grep -c '<h1'
  ```

- **The status.** `curl -s -o /dev/null -w '%{http_code}' <url>` on a path you made up must print `404`. A host rule that sends every path to `index.html` prints `200`.
- **Google's own view.** URL Inspection in Search Console shows the HTML Google received and the canonical it chose. Lighthouse and the Elements panel read the page after your JavaScript ran, so neither one proves the response.

## Common Mistakes

### 1. Page tags in the file every page shares
**Mistake:** Adding a canonical and Open Graph tags to `index.html`, or to the root layout.

```html
<!-- ❌ BAD: index.html, sent for /, /products/42 and /about -->
<title>Acme</title>
<meta name="description" content="Tools for small kitchens" />
<link rel="canonical" href="https://example.com/" />
```

```jsx
// ✅ GOOD: the page sets its own, and index.html sets none of these.
// React 19 moves them into <head>. SSR or SSG puts them in the response.
export default function ProductPage({ product }) {
  return (
    <>
      <title>{`${product.name} | Acme`}</title>
      <meta name="description" content={product.summary} />
      <link rel="canonical" href={`https://example.com/products/${product.id}`} />
      <ProductTemplate product={product} />
    </>
  );
}
```

**Why it matters:** The shared canonical tells a search engine that each page is a copy of the home page. Setting tags in both places is no better, because React adds tags and does not replace yours. With a static title and description in `index.html`, React 19.3 left two of each in Chromium, and the static description came first.

### 2. "Not found" with status 200
**Mistake:** Handling a missing item in the interface only.

```jsx
// ❌ BAD: the visitor reads "not found", the crawler reads 200 OK
<Route path="*" element={<h1>Page not found</h1>} />
```

```jsx
// ✅ GOOD: with a server, answer 404 (React Router 8, framework mode)
import { data } from "react-router";

export async function loader({ params }) {
  const product = await findProduct(params.id);
  if (!product) throw data("Not found", { status: 404 });
  return product;
}

// ✅ GOOD: with static files only, add the tag Google reads after rendering
const NotFoundPage = () => (
  <>
    <meta name="robots" content="noindex" />
    <h1>Page not found</h1>
  </>
);
```

**Why it matters:** Search engines call this a soft 404. Every deleted product and mistyped link becomes one more page with nothing on it. The Angular template goes a step further: its catch-all is `redirectTo: ''`, so an unknown path shows the home page. That is fine for one screen and wrong for a catalogue.

### 3. Structured data the page cannot back up
**Mistake:** Keeping the sample values from the documentation, and printing raw text into a script tag.

{% raw %}
```jsx
// ❌ BAD: nobody left 127 reviews, and a name containing </script> ends the tag
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Product",
  name: product.name,
  aggregateRating: { "@type": "AggregateRating", ratingValue: 4.8, reviewCount: 127 },
};
<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
```

```jsx
// ✅ GOOD: a rating only when the page shows one, and < is escaped
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Product",
  name: product.name,
  ...(product.reviewCount > 0 && {
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: product.rating,
      reviewCount: product.reviewCount,
    },
  }),
};
const json = JSON.stringify(jsonLd).replace(/</g, "\\u003c");
<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
```
{% endraw %}

**Why it matters:** Ratings that did not come from real users can bring a manual action from Google. The unescaped version is also a cross-site scripting hole as soon as somebody else can edit a product name. A schema validator checks the shape of the data and cannot tell an invented rating from a real one, so a person has to.

### 4. Hiding a page with robots.txt
**Mistake:** Disallowing a path to keep it out of search results.

```txt
# ❌ BAD: Google may not open the page, so it never sees a noindex rule on it
User-agent: *
Disallow: /print/
```

```txt
# ✅ GOOD: the page may be fetched, and its response says to leave it out
HTTP/1.1 200 OK
X-Robots-Tag: noindex
```

**Why it matters:** A disallowed URL can still be listed when another site links to it. `robots.txt` is also public, so it hands out the list of paths you wanted quiet. Use `noindex` for pages nobody needs to find, and [authentication](authentication.html) for pages that are private.

## Quick Quiz

{% include quiz.html id="seo-1"
   question="An agent added a <code>&lt;title&gt;</code> to each page of a client-rendered app, and the Elements panel shows the right one. What do you look at next?"
   options="A|The HTML response, fetched with curl;;B|The SEO score Lighthouse gives the same page;;C|The same page in a second browser with an empty cache"
   correct="A"
   explanation="The other two run your JavaScript first, just like the Elements panel. Link preview bots stop at the response, so that is the view still missing from your review." %}

{% include quiz.html id="seo-2"
   question="A visitor opens a product that was deleted last week. Who has to answer 404?"
   options="A|The page component, in an effect after the request fails;;B|The catch-all route of the client router;;C|The sitemap, by dropping the URL at the next build;;D|The server, before it sends the response"
   correct="D"
   explanation="The status travels in the headers, and they are gone before a component runs in the browser. Removing the URL from the sitemap is good housekeeping, but the old link still exists and still needs an answer." %}

{% include quiz.html id="seo-3"
   question="Your print-view pages are public but should stay out of search results. What does that?"
   options="A|A Disallow line for them in robots.txt;;B|A noindex rule in their response;;C|Leaving them out of the sitemap"
   correct="B"
   explanation="A crawler has to fetch the page to see noindex, so do not disallow it as well. A disallowed URL, or one missing from the sitemap, can still be listed when somebody links to it." %}

{% include quiz.html id="seo-4"
   question="You want an agent to add JSON-LD to a product page. Which context helps most?"
   options="A|The full list of Product properties from schema.org;;B|The markup of a competitor whose results show stars;;C|The object the page renders, and a note of what it lacks;;D|A checklist of rich result types"
   correct="C"
   explanation="The markup may only describe what the page shows. A list of possible properties, or somebody else's finished markup, invites the agent to fill fields for which you have no data." %}

{% include quiz.html id="seo-5"
   question="A colleague asks for an <code>llms.txt</code> to rank better in Google. What do you answer?"
   options="A|Search ignores it, though other tools may read it;;B|It is required before a page can appear in AI Overviews;;C|It replaces the sitemap for AI crawlers"
   correct="A"
   explanation="Google says so in its own guide, and its AI features use the same index as Search. The file can still help an agent find its way around developer documentation." %}

## References

- [Understand the JavaScript SEO basics](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics), Google Search Central, updated March 2026: rendering, status codes, soft 404s
- [Guide to optimizing for generative AI features](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide), Google Search Central, updated December 2026: what AI Overviews need, and what they ignore
- [Block indexing with noindex](https://developers.google.com/search/docs/crawling-indexing/block-indexing), Google Search Central, updated December 2025
- [Loading UI and status codes](https://nextjs.org/docs/app/api-reference/file-conventions/loading), Next.js documentation, updated October 2026: why a streamed 404 is a 200
- [The rise of the AI crawler](https://vercel.com/blog/the-rise-of-the-ai-crawler), Vercel and MERJ, December 2024: which crawlers ran JavaScript
- [Server Side Rendering](ssr.html) and [Static Site Generation](ssg.html): the two ways to put the page in the response
- [Page](page.html): the component that owns a URL's metadata
